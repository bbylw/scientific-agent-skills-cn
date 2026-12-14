import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import type { Plugin } from "vite-plus";
import { readCatalog, preferred, type Catalog } from "./lib/catalog";
import { createHighlighterFor, createRenderer, scanLangs, type Renderer } from "./lib/markdown";
import { BASE, pageUrl } from "./lib/site";
import { renderSkillPage, renderOverviewPage, siteHeader, type SiteMeta } from "./lib/templates";

const MD_EXT = /\.md$/;

function read(file: string): string {
  return fs.readFileSync(file, "utf8");
}

function listRefs(dir: string): { name: string; file: string; size: number }[] {
  const refDir = path.join(dir, "references");
  if (!fs.existsSync(refDir)) return [];
  return fs
    .readdirSync(refDir)
    .filter((f) => MD_EXT.test(f))
    .sort()
    .map((f) => {
      const p = path.join(refDir, f);
      const zh = p.replace(MD_EXT, ".zh.md");
      const target = fs.existsSync(zh) ? zh : p;
      return { name: f, file: target, size: fs.statSync(p).size };
    });
}

/** 递归收集技能目录下的 md 文件（用于识别语言），并把读过的文本写入缓存供后续复用 */
function collectSkillTexts(skillDir: string, out: string[]): void {
  const walk = (dir: string) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (MD_EXT.test(e.name)) out.push(readCached(p));
    }
  };
  walk(skillDir);
}

/** 已读文件缓存：同一批文本只读一次，避免同一文件被读多遍 */
const readCache = new Map<string, string>();
function readCached(file: string): string {
  const hit = readCache.get(file);
  if (hit !== undefined) return hit;
  const text = read(file);
  readCache.set(file, text);
  return text;
}

export interface GenerateResult {
  input: Record<string, string>;
  pages: string[];
  total: number;
}

export async function generateSite(root: string): Promise<GenerateResult> {
  const catalog: Catalog = readCatalog(root);
  const skillsRoot = path.join(root, "skills");
  const guidesRoot = path.join(root, "docs", "skill-guides");

  // ---------- 1. 收集文本，确定需要的语言 ----------
  // 同一轮生成内复用文本：收集时顺带把读过的内容存入缓存，后续读同一文件不再碰磁盘。
  readCache.clear();
  const allTexts: string[] = [];
  for (const e of catalog.skills) {
    const dir = path.join(skillsRoot, e.slug);
    if (!fs.existsSync(dir)) continue;
    collectSkillTexts(dir, allTexts);
    const guide = path.join(guidesRoot, `${e.slug}.md`);
    if (fs.existsSync(guide)) allTexts.push(readCached(guide));
  }
  const extraDocs = ["examples.md", "security-report.md", "open-source-sponsors.md"]
    .map((f) => path.join(root, "docs", f))
    .filter((f) => fs.existsSync(f));
  for (const f of extraDocs) allTexts.push(readCached(f));

  // ---------- 2. 高亮器 ----------
  const langs = scanLangs(allTexts);
  const highlighter = await createHighlighterFor(langs);
  const renderer: Renderer = createRenderer(highlighter);

  const site: SiteMeta = {
    title: "科学智能体技能",
    description: "面向科学研究的 Agent Skills 中文站",
    total: catalog.total,
  };

  const input: Record<string, string> = { main: path.join(root, "index.html") };
  const pages: string[] = [];

  // ---------- 3. 每个技能详情页 ----------
  const refsOutDir = path.join(root, "public", "refs");
  fs.mkdirSync(refsOutDir, { recursive: true });
  // 清理已不存在的技能的旧 refs，避免发布残留文件
  const liveRefFiles = new Set(catalog.skills.map((s) => `${s.slug}.json`));
  for (const f of fs.readdirSync(refsOutDir)) {
    if (f.endsWith(".json") && !liveRefFiles.has(f)) {
      fs.rmSync(path.join(refsOutDir, f), { force: true });
    }
  }

  async function renderRefs(
    entry: (typeof catalog.skills)[number],
    dir: string,
  ): Promise<{ name: string; size: number }[]> {
    const refs = listRefs(dir);
    if (!refs.length) return refs;
    const payload: Record<string, string> = {};
    for (const r of refs) {
      const raw = matter(readCached(r.file));
      payload[r.name] = renderer.render(raw.content).html;
    }
    fs.writeFileSync(path.join(refsOutDir, `${entry.slug}.json`), JSON.stringify(payload), "utf8");
    return refs;
  }

  for (let i = 0; i < catalog.skills.length; i++) {
    const entry = catalog.skills[i]!;
    const dir = path.join(skillsRoot, entry.slug);
    if (!fs.existsSync(dir)) continue;
    const skillPath = path.join(dir, "SKILL.md");
    if (!fs.existsSync(skillPath)) continue;

    const skillPick = preferred(skillPath);
    const skillRaw = matter(readCached(skillPick.file));
    const skillBody = skillRaw.content.replace(/^#\s+.+\n/, "");
    const skillDoc = renderer.render(skillBody);

    const guidePath = path.join(guidesRoot, `${entry.slug}.md`);
    let guideDoc = null as ReturnType<Renderer["render"]> | null;
    let guideZh = false;
    if (fs.existsSync(guidePath)) {
      const gPick = preferred(guidePath);
      guideZh = gPick.zh;
      const gRaw = matter(readCached(gPick.file));
      // 去掉开头的面包屑、H1，以及与页面 hero 重复的首张配图
      const body = gRaw.content
        .replace(/^\[[^\]]*\]\([^)]*\)[^\n]*\n+/, "")
        .replace(/^#\s+.+\n+/, "")
        .replace(/!\[[^\]]*\]\([^)]*images\/[^)]*\)\s*\n+/, "")
        .replace(/^\*[^*\n]*(?:查看完整尺寸|View the full-size)[^*\n]*\*\s*\n+/m, "");
      guideDoc = renderer.render(body);
    }

    // 元信息
    const meta: Record<string, string> = {};
    const fm = skillRaw.data as Record<string, unknown>;
    if (fm.license) meta["license"] = String(fm.license);
    const md = (fm.metadata ?? {}) as Record<string, unknown>;
    if (md.version) meta["version"] = String(md.version);
    if (md["last-reviewed"]) meta["last-reviewed"] = String(md["last-reviewed"]);

    // 参考资料 → 懒加载 JSON
    const refs = await renderRefs(entry, dir);

    const html = renderSkillPage({
      entry,
      site,
      guide: guideDoc,
      skill: skillDoc,
      guideZh,
      skillZh: skillPick.zh,
      meta,
      refs,
      prev: catalog.skills[i - 1]
        ? { slug: catalog.skills[i - 1].slug, name: catalog.skills[i - 1].name }
        : undefined,
      next: catalog.skills[i + 1]
        ? { slug: catalog.skills[i + 1].slug, name: catalog.skills[i + 1].name }
        : undefined,
      hasImage: fs.existsSync(path.join(root, "public", "images", `${entry.slug}.webp`)),
    });

    const outDir = path.join(dir);
    fs.writeFileSync(path.join(outDir, "index.html"), html, "utf8");
    input[`skills/${entry.slug}/index`] = path.join(outDir, "index.html");
    pages.push(`/skills/${entry.slug}/`);
  }

  // ---------- 4. 技能总览页 ----------
  const overviewDir = path.join(skillsRoot);
  fs.writeFileSync(
    path.join(overviewDir, "index.html"),
    renderOverviewPage({
      site,
      entries: catalog.skills,
      sections: catalog.sections.map((s) => ({ title: s.title, count: s.count })),
    }),
    "utf8",
  );
  input["skills/index"] = path.join(overviewDir, "index.html");
  pages.push("/skills/");

  // ---------- 5. 文档页 ----------
  const docPages: { dir: string; file: string; title: string; kicker: string }[] = [
    { dir: "examples", file: "examples.md", title: "工作流示例", kicker: "Workflow Examples" },
    { dir: "security", file: "security-report.md", title: "安全审计报告", kicker: "Security" },
    { dir: "sponsors", file: "open-source-sponsors.md", title: "开源赞助方", kicker: "Sponsors" },
  ];

  for (const dp of docPages) {
    const src = path.join(root, "docs", dp.file);
    if (!fs.existsSync(src)) continue;
    const pick = preferred(src);
    const raw = matter(readCached(pick.file));
    const body = raw.content.replace(/^#\s+.+\n/, "");
    const rendered = renderer.render(body);
    const outDir = path.join(root, "docs", dp.dir);
    fs.mkdirSync(outDir, { recursive: true });
    const outFile = path.join(outDir, "index.html");
    fs.writeFileSync(
      outFile,
      renderDocPage({
        title: dp.title,
        kicker: dp.kicker,
        html: rendered.html,
        headings: rendered.headings,
        total: catalog.total,
        zh: pick.zh,
        dirName: dp.dir,
      }),
      "utf8",
    );
    input[`docs/${dp.dir}/index`] = outFile;
    pages.push(`/docs/${dp.dir}/`);
  }

  // ---------- 6. sitemap.xml / robots.txt / 404 ----------
  const sitemapUrls = ["/", ...pages].map((p) => pageUrl(p));
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls.map((u) => `  <url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n`;
  fs.writeFileSync(path.join(root, "public", "sitemap.xml"), sitemap, "utf8");
  fs.writeFileSync(
    path.join(root, "public", "robots.txt"),
    `User-agent: *\nAllow: /\nSitemap: ${pageUrl("sitemap.xml")}\n`,
    "utf8",
  );
  // 404 页面必须经过 Vite 处理，否则 CSS/JS 路径留在 /src 下，构建后无法访问。
  const notFoundHtml = path.join(root, "404.html");
  fs.writeFileSync(notFoundHtml, render404Page(catalog.total), "utf8");
  input["404"] = notFoundHtml;
  // 清掉旧版写在 public 下的副本，避免覆盖构建产物
  fs.rmSync(path.join(root, "public", "404.html"), { force: true });

  return { input, pages, total: catalog.total };
}

/** 404 页面（GitHub Pages 会自动取用根目录 404.html） */
function render404Page(total: number): string {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="theme-color" content="#0c0c0f">
<title>页面未找到 · 科学智能体技能</title>
<meta name="description" content="您访问的页面不存在。可从全部 ${total} 个技能列表重新进入。">
<link rel="icon" href="${BASE}favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/src/styles/app.css">
<script type="module" src="/src/doc.ts"></script>
</head>
<body>
<div class="noise"></div>
${siteHeader({ active: "", total })}
<main class="doc-main">
  <div class="doc-wrap">
    <article>
      <nav class="crumb"><a href="${BASE}">首页</a><span class="sep">/</span><span style="color:#c9c9d4">404</span></nav>
      <header class="doc-head">
        <span class="doc-kicker">Not Found</span>
        <h1 class="doc-title">页面未找到</h1>
        <p class="doc-summary">链接可能已变更，或该页面已下线。</p>
      </header>
      <div class="prose">
        <p><a href="${BASE}skills/">浏览全部 ${total} 个技能</a>，或<a href="${BASE}">返回首页</a>。</p>
      </div>
    </article>
  </div>
</main>
</body>
</html>`;
}

/** 通用文档页（examples / security / sponsors） */
function renderDocPage(o: {
  title: string;
  kicker: string;
  html: string;
  headings: { level: number; text: string; id: string }[];
  total: number;
  zh: boolean;
  dirName?: string;
}): string {
  const toc = o.headings
    .filter((h) => h.level === 2 || h.level === 3)
    .slice(0, 80)
    .map(
      (h) =>
        `<li class="lv${h.level}"><a href="#${h.id}" data-toc-link="${h.id}">${h.text.replace(/<[^>]+>/g, "")}</a></li>`,
    )
    .join("\n");
  const activeKey =
    o.dirName === "examples" ? "examples" : o.dirName === "security" ? "security" : "";
  const tocCount = o.headings.filter((h) => h.level === 2).length;
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="theme-color" content="#0c0c0f">
<title>${o.title} · 科学智能体技能</title>
<meta name="description" content="${o.title} · 科学智能体技能中文站">
<link rel="canonical" href="${pageUrl(`docs/${o.dirName ?? ""}/`)}">
<link rel="icon" href="${BASE}favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/src/styles/app.css">
<script type="module" src="/src/doc.ts"></script>
</head>
<body>
<div class="noise"></div>
${siteHeader({ active: activeKey, total: o.total })}
<main class="doc-main">
  <div class="doc-wrap">
    ${toc ? `<aside class="toc"><details class="toc-details" open><summary class="toc-summary">本页目录 <span class="toc-count">${tocCount} 节</span></summary><div class="toc-title">本页目录</div><ol>${toc}</ol></details></aside>` : "<div></div>"}
    <article>
      <nav class="crumb"><a href="${BASE}">首页</a><span class="sep">/</span><span style="color:#c9c9d4">${o.title}</span></nav>
      <header class="doc-head">
        <span class="doc-kicker">${o.kicker}</span>
        <h1 class="doc-title">${o.title}</h1>
      </header>
      <div class="prose">${o.html}</div>
      <div class="doc-end-mark">— 全文完 —</div>
    </article>
  </div>
</main>
</body>
</html>`;
}

/** Vite 插件：构建/开发前生成静态页面 */
export function ssgPlugin(): Plugin {
  return {
    name: "scientific-agent-skills-ssg",
    enforce: "pre",
    async config(_config, env) {
      const root = process.cwd();
      const start = Date.now();
      const result = await generateSite(root);
      const cost = ((Date.now() - start) / 1000).toFixed(1);
      console.log(
        `\n[ssg] ${result.pages.length} 个页面已生成（${result.total} 个技能，${cost}s）\n`,
      );
      return {
        build: {
          rollupOptions: { input: result.input },
        },
        define: {
          __SSG_MODE__: JSON.stringify(env.command),
        },
      };
    },
  };
}
