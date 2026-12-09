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

export function readToolsHtml(): string {
  const btn = (v: number, label: string) =>
    `<button class="read-btn" type="button" data-read-size="${v}" aria-pressed="false" aria-label="字号 ${label}">${label}</button>`;
  return `<div class="read-tools" data-read-tools role="group" aria-label="阅读字号"><span class="read-size-label">字号</span>${btn(0.92, "小")}${btn(1, "标准")}${btn(1.13, "大")}${btn(1.28, "特大")}</div>`;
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
  return `<aside class="toc"><details class="toc-details"><summary class="toc-summary">本页目录 <span class="toc-count">${headings.filter((h) => h.level === 2).length} 节</span></summary><div class="toc-title">本页目录</div><ol>${items}</ol></details></aside>`;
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
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap">
          <span class="doc-kicker" style="margin-bottom:0">${esc(subsectionShort(entry.subsection))}</span>
          ${readToolsHtml()}
        </div>
        <h1 class="doc-title" style="margin-top:16px">${esc(entry.name)}</h1>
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
  const chips = [
    `<button class="chip" type="button" data-section="" aria-pressed="true">全部 ${entries.length}</button>`,
    ...sections.map(
      (s) =>
        `<button class="chip" type="button" data-section="${esc(s.title)}" aria-pressed="false">${esc(sectionShort(s.title))} <span class="chip-n">${s.count}</span></button>`,
    ),
  ].join("\n    ");

  const cards = entries
    .map(
      (
        e,
      ) => `<a class="skill-card" href="${BASE}skills/${esc(e.slug)}/" data-slug="${esc(e.slug)}" data-section="${esc(e.section)}" data-search="${esc((e.name + " " + e.slug + " " + e.description + " " + e.section + " " + e.subsection).toLowerCase())}">
  <h3>${esc(e.name)}</h3>
  <div class="meta-line"><span class="tag">${esc(subsectionShort(e.subsection))}</span><span class="slug">${esc(e.slug)}</span></div>
  <p>${esc(e.description)}</p>
</a>`,
    )
    .join("\n");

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
<body>
<div class="noise"></div>
${siteHeader({ active: "skills", total: site.total })}
<main class="doc-main">
  <div class="overview-head">
    <nav class="crumb"><a href="${BASE}">首页</a><span class="sep">/</span><span style="color:#c9c9d4">全部技能</span></nav>
    <h1 class="doc-title" style="margin-bottom:10px">全部 ${entries.length} 个科学技能</h1>
    <p class="doc-summary">覆盖 ${sections.length} 个科学领域分类。按名称、标识或用途搜索，或按分类筛选。</p>
  </div>
  <div class="filter-bar">
    <div class="filter-inner">
      <div class="search-box">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input type="search" placeholder="搜索技能名称、关键词…" aria-label="搜索技能" data-search-input>
      </div>
      <div class="chips" data-chips>
    ${chips}
      </div>
    </div>
  </div>
  <div class="skill-grid" data-grid>
${cards}
    <div class="empty-state" data-empty hidden>没有匹配的技能，试试其他关键词。</div>
  </div>
</main>
</body>
</html>`;
}
