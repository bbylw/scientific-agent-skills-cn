import type { SkillEntry } from "./catalog";
import { sectionShort, subsectionShort } from "./catalog";
import type { Heading, RenderResult } from "./markdown";
import { BASE, pageUrl } from "./site";

const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const stripTags = (s: string): string => s.replace(/<[^>]+>/g, "");

export interface SiteMeta {
  title: string;
  description: string;
  total: number;
}

export function siteHeader(opts: { active?: string; total: number }): string {
  const a = opts.active ?? "";
  const link = (href: string, label: string, key: string, extra = "") =>
    `<a href="${href.startsWith("/") ? BASE + href.slice(1) : href}"${a === key ? ' aria-current="page"' : ""}${extra}>${label}</a>`;
  const navLinks = `
      ${link("/skills/", `全部技能 <span class="nav-count">${opts.total}</span>`, "skills")}
      ${link("/docs/examples/", "工作流示例", "examples")}
      ${link("/docs/security/", "安全审计", "security")}
      ${link("https://github.com/K-Dense-AI/scientific-agent-skills", "上游仓库", "upstream", ' target="_blank" rel="noopener"')}`;
  return `<header class="site-header">
  <div class="inner">
    <a class="brand" href="${BASE}"><span class="mark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 3h5M10.5 3v6.2L6.2 17.4A2.6 2.6 0 0 0 8.5 21.5h7a2.6 2.6 0 0 0 2.3-4.1L13.5 9.2V3"/><path d="M7.6 14.6h8.8"/></svg></span>Scientific Agent Skills</a>
    <div class="spacer"></div>
    <nav class="nav-links">${navLinks}
    </nav>
    <button class="nav-toggle" type="button" data-nav-toggle aria-controls="site-menu" aria-expanded="false" aria-label="打开菜单">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
    </button>
  </div>
  <div class="mobile-menu" id="site-menu">
    <nav class="mobile-links">${navLinks}
    </nav>
  </div>
</header>`;
}

function tocHtml(headings: Heading[]): string {
  const items = headings
    .filter((h) => h.level === 2 || h.level === 3)
    .slice(0, 60)
    .map(
      (h) =>
        `<li class="lv${h.level}"><a href="#${h.id}" data-toc-link="${h.id}">${esc(stripTags(h.text))}</a></li>`,
    )
    .join("\n");
  if (!items) return "";
  return `<aside class="toc"><details class="toc-details" open><summary class="toc-summary">本页目录 <span class="toc-count">${headings.filter((h) => h.level === 2).length} 节</span></summary><div class="toc-title">本页目录</div><ol>${items}</ol></details></aside>`;
}

export interface SkillPageContext {
  entry: SkillEntry;
  site: SiteMeta;
  guide: RenderResult | null;
  skill: RenderResult;
  guideZh: boolean;
  skillZh: boolean;
  meta: Record<string, string>;
  refs: { name: string; size: number }[];
  prev?: { slug: string; name: string };
  next?: { slug: string; name: string };
  hasImage: boolean;
}

/** 合并两部分标题，生成目录（去掉重复的 Overview 等） */
function mergeHeadings(guide: Heading[], skill: Heading[]): Heading[] {
  const seen = new Set<string>();
  const out: Heading[] = [];
  for (const h of [...guide, ...skill]) {
    if (h.level < 2) continue;
    const key = h.text.trim().toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(h);
  }
  return out;
}

export function renderSkillPage(ctx: SkillPageContext): string {
  const { entry, site, guide, skill, meta, refs, prev, next, hasImage } = ctx;
  const headings = mergeHeadings(guide?.headings ?? [], skill.headings);
  const desc = entry.description.slice(0, 200);

  const metaPills = [
    meta["license"] ? `<span class="meta-pill">许可 <b>${esc(meta["license"])}</b></span>` : "",
    meta["version"] ? `<span class="meta-pill">版本 <b>${esc(meta["version"])}</b></span>` : "",
    meta["last-reviewed"]
      ? `<span class="meta-pill">审阅 <b>${esc(meta["last-reviewed"])}</b></span>`
      : "",
    `<span class="meta-pill">${esc(sectionShort(entry.section))}</span>`,
  ]
    .filter(Boolean)
    .join("\n");

  const refsHtml = refs.length
    ? `<section class="panel" id="references">
  <h2>参考资料</h2>
  <p class="panel-lead">该技能随附 ${refs.length} 份参考文档，按需展开（内容按需加载；尚未汉化的部分显示英文原文）。</p>
  <div class="ref-list" data-refs="${esc(entry.slug)}">
    ${refs
      .map(
        (r) =>
          `<details class="ref-group" data-ref="${esc(r.name)}"><summary><span class="fname">${esc(r.name)}</span><span>${(r.size / 1024).toFixed(0)} KB</span></summary><div class="ref-body">正在加载…</div></details>`,
      )
      .join("\n    ")}
  </div>
</section>`
    : "";

  const pager =
    prev || next
      ? `<nav class="pager">
  ${prev ? `<a href="${BASE}skills/${esc(prev.slug)}/"><div class="dir">← 上一个</div><div class="name">${esc(prev.name)}</div></a>` : "<span></span>"}
  ${next ? `<a class="next" href="${BASE}skills/${esc(next.slug)}/"><div class="dir">下一个 →</div><div class="name">${esc(next.name)}</div></a>` : "<span></span>"}
</nav>`
      : "";

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="theme-color" content="#0c0c0f">
<title>${esc(entry.name)} · 科学智能体技能</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="科学智能体技能">
<meta property="og:title" content="${esc(entry.name)}">
<meta property="og:description" content="${esc(desc)}">
${hasImage ? `<meta property="og:image" content="${pageUrl(`images/${entry.slug}.webp`)}">` : ""}
<link rel="canonical" href="${pageUrl(`skills/${entry.slug}/`)}">
<link rel="icon" href="${BASE}favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/src/styles/app.css">
<script type="module" src="/src/doc.ts"></script>
</head>
<body>
<div class="noise"></div>
${siteHeader({ active: "skills", total: site.total })}
<main class="doc-main">
  <div class="doc-wrap">
    ${tocHtml(headings)}
    <article>
      <nav class="crumb">
        <a href="${BASE}">首页</a><span class="sep">/</span>
        <a href="${BASE}skills/">全部技能</a><span class="sep">/</span>
        <span>${esc(sectionShort(entry.section))}</span><span class="sep">/</span>
        <span style="color:#c9c9d4">${esc(entry.name)}</span>
      </nav>
      <header class="doc-head">
        <span class="doc-kicker">${esc(subsectionShort(entry.subsection))}</span>
        <h1 class="doc-title">${esc(entry.name)}</h1>
        <p class="doc-summary">${esc(entry.description)}</p>
        <div class="doc-meta">
          ${metaPills}
          <span class="meta-pill">目录 <b>skills/${esc(entry.slug)}</b></span>
        </div>
      </header>
      ${
        hasImage
          ? `<figure class="doc-hero"><img src="${BASE}images/${esc(entry.slug)}.webp" srcset="${BASE}images/${esc(entry.slug)}-800.webp 800w, ${BASE}images/${esc(entry.slug)}.webp 1536w" sizes="(max-width: 760px) 100vw, 760px" width="1536" height="864" alt="${esc(entry.name)} 工作流示意" loading="lazy" decoding="async"></figure>`
          : ""
      }
      ${
        guide
          ? `<section class="panel" id="guide">
  <h2>技能导览${ctx.guideZh ? "" : ' <span style="font-size:11px;color:#6a6a76;font-weight:400">（原文）</span>'}</h2>
  <div class="prose">${guide.html}</div>
</section>`
          : ""
      }
      <section class="panel" id="technical">
        <h2>技术文档${ctx.skillZh ? "" : ' <span style="font-size:11px;color:#6a6a76;font-weight:400">（原文）</span>'}</h2>
        <div class="prose">${skill.html}</div>
      </section>
      ${refsHtml}
      <div class="doc-end-mark">— 全文完 —</div>
      ${pager}
      <div class="doc-foot">
        <span>来源：K-Dense Inc. · MIT 许可</span>
        <a href="https://github.com/K-Dense-AI/scientific-agent-skills/blob/main/skills/${esc(entry.slug)}/SKILL.md" target="_blank" rel="noopener">查看上游原文</a>
        <a href="${BASE}skills/">返回全部技能</a>
      </div>
    </article>
  </div>
</main>
</body>
</html>`;
}

export interface OverviewContext {
  site: SiteMeta;
  entries: SkillEntry[];
  sections: { title: string; count: number }[];
}

export function renderOverviewPage(ctx: OverviewContext): string {
  const { site, entries, sections } = ctx;
  const groupId = (index: number): string => `cat-${index + 1}`;

  const groups = sections.map((s, index) => {
    const bySubsection = new Map<string, SkillEntry[]>();
    for (const e of entries) {
      if (e.section !== s.title) continue;
      const list = bySubsection.get(e.subsection) ?? [];
      list.push(e);
      bySubsection.set(e.subsection, list);
    }
    return {
      title: sectionShort(s.title),
      id: groupId(index),
      count: s.count,
      subsections: [...bySubsection.entries()].map(([title, list]) => ({
        title: subsectionShort(title),
        id: `${groupId(index)}-${[...bySubsection.keys()].indexOf(title) + 1}`,
        subId: "",
        entries: list,
      })),
    };
  });
  // stable subsection ids from order
  groups.forEach((g, gi) => {
    g.subsections.forEach((sub, si) => {
      sub.id = `${groupId(gi)}-sub-${si + 1}`;
    });
  });

  const toc = groups
    .map((g) => {
      const subs = g.subsections
        .map(
          (sub) =>
            `<li class="lv3"><a href="#${sub.id}" data-toc-link="${sub.id}">${esc(sub.title)} <span class="toc-n">${sub.entries.length}</span></a></li>`,
        )
        .join("\n                ");
      return `<li class="toc-cat"><a href="#${g.id}" data-toc-link="${g.id}">${esc(g.title)} <span class="toc-n">${g.count}</span></a><ol>
                ${subs}
              </ol></li>`;
    })
    .join("\n            ");

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="theme-color" content="#0c0c0f">
<title>全部 ${entries.length} 个技能 · 科学智能体技能</title>
<meta property="og:type" content="website">
<meta property="og:site_name" content="科学智能体技能">
<meta property="og:title" content="全部 ${entries.length} 个技能 · 科学智能体技能">
<meta property="og:description" content="${esc(`按科学领域浏览 ${entries.length} 个开箱即用的 Agent Skills，可直接用于 Claude Code、Cursor、Codex 等智能体。`)}">
<link rel="canonical" href="${pageUrl("skills/")}">
<link rel="icon" href="${BASE}favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/src/styles/app.css">
<script type="module" src="/src/overview.ts"></script>
</head>
<body class="skills-page">
<div class="noise"></div>
${siteHeader({ active: "skills", total: site.total })}
<main class="skills-main">
  <div class="skills-layout">
    <aside class="skills-side">
      <div class="side-search">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input type="search" placeholder="搜索技能…" aria-label="搜索技能" data-search-input>
        <kbd>/</kbd>
      </div>
      <nav class="side-nav" aria-label="技能分类">
        <p class="side-title">按领域浏览</p>
        <ol>
            ${toc}
        </ol>
      </nav>
      <p class="side-foot">共 ${entries.length} 个技能 · ${sections.length} 个领域</p>
    </aside>
    <article class="skills-body">
      <nav class="crumb"><a href="${BASE}">首页</a><span class="sep">/</span><span style="color:#c9c9d4">全部技能</span></nav>
      <header class="doc-head skills-head">
        <span class="doc-kicker">技能索引</span>
        <h1 class="doc-title">全部 ${entries.length} 个科学技能</h1>
        <p class="doc-summary">覆盖 ${sections.length} 个科学领域。按领域和子类浏览，也可搜索名称、标识或用途。点任意技能进入详情。</p>
      </header>
      <div class="side-search side-search-topbar">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input type="search" placeholder="搜索技能名称、关键词…" aria-label="搜索技能" data-search-input-top>
        <kbd>/</kbd>
      </div>
      <p class="index-count" data-count role="status"></p>
      <p class="index-empty" data-empty hidden>没有匹配的技能，试试其他关键词。</p>
${groups
  .map(
    (
      g,
    ) => `<section class="index-group" id="${g.id}" data-group data-section-title="${esc(g.title)}">
  <h2><a class="group-anchor" href="#${g.id}">#</a>${esc(g.title)} <span class="group-n">${g.count}</span></h2>
${g.subsections
  .map(
    (
      sub,
    ) => `  ${sub.title === g.title ? "" : `<h3 id="${sub.id}"><a class="group-anchor" href="#${sub.id}">#</a>${esc(sub.title)} <span class="group-n">${sub.entries.length}</span></h3>`}
  <div class="table-wrap"${sub.title === g.title ? ` id="${sub.id}"` : ""}>
    <table class="index-table">
      <thead><tr><th scope="col">技能</th><th scope="col">说明</th></tr></thead>
      <tbody>
${sub.entries
  .map(
    (e) =>
      `        <tr data-row data-search="${esc((e.name + " " + e.slug + " " + e.description + " " + g.title + " " + sub.title).toLowerCase())}"><td><a href="${BASE}skills/${esc(e.slug)}/">${esc(e.name)}</a><span class="row-slug">${esc(e.slug)}</span></td><td>${esc(e.description)}</td></tr>`,
  )
  .join("\n")}
      </tbody>
    </table>
  </div>`,
  )
  .join("\n")}
</section>`,
  )
  .join("\n")}
      <div class="doc-end-mark">— 全文完 —</div>
      <div class="doc-foot">
        <span>来源：K-Dense Inc. · MIT 许可</span>
        <a href="https://github.com/K-Dense-AI/scientific-agent-skills" target="_blank" rel="noopener">上游仓库</a>
      </div>
    </article>
  </div>
</main>
</body>
</html>`;
}
