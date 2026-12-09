import { BASE } from "./site";
import MarkdownIt from "markdown-it";
import anchor from "markdown-it-anchor";
import { createHighlighter, type Highlighter } from "shiki";

/** 代码块语言别名归一 */
const LANG_ALIAS: Record<string, string> = {
  sh: "bash",
  shell: "bash",
  console: "bash",
  zsh: "bash",
  py: "python",
  python3: "python",
  js: "javascript",
  ts: "typescript",
  yml: "yaml",
  rb: "ruby",
  jl: "julia",
  text: "text",
  txt: "text",
  plain: "text",
  plaintext: "text",
  output: "text",
  nohighlight: "text",
  csharp: "csharp",
  "c++": "cpp",
  matlab: "matlab",
  R: "r",
};

/** shiki 支持的语言子集（按需加载，控制构建耗时） */
const LANG_CANDIDATES = [
  "python",
  "bash",
  "json",
  "yaml",
  "r",
  "sql",
  "typescript",
  "javascript",
  "markdown",
  "c",
  "cpp",
  "julia",
  "matlab",
  "ruby",
  "xml",
  "html",
  "css",
  "toml",
  "ini",
  "diff",
  "text",
  "csv",
  "tex",
  "docker",
  "makefile",
  "powershell",
  "groovy",
  "scala",
  "java",
  "go",
  "rust",
  "php",
  "lua",
  "perl",
];

/** 扫描文本中出现的代码块语言 */
export function scanLangs(texts: string[]): string[] {
  const found = new Set<string>();
  const re = /^[ \t]*(?:```|~~~)[ \t]*([\w+#.-]+)/gm;
  for (const text of texts) {
    let m: RegExpExecArray | null;
    while ((m = re.exec(text))) {
      const raw = m[1].toLowerCase();
      found.add(LANG_ALIAS[raw] ?? LANG_ALIAS[m[1]] ?? raw);
    }
  }
  const known = LANG_CANDIDATES.filter((l) => found.has(l));
  return known.length ? known : ["python"];
}

export async function createHighlighterFor(langs: string[]): Promise<Highlighter> {
  const safe = langs.filter((l) => LANG_CANDIDATES.includes(l));
  return createHighlighter({
    themes: ["github-dark"],
    langs: safe.length ? safe : ["python"],
  });
}

export interface Heading {
  level: number;
  text: string;
  id: string;
}

export interface RenderResult {
  html: string;
  headings: Heading[];
}

export interface RenderOptions {
  /** 是否把 ../images/x.png 改写为 /images/x.webp */
  rewriteImages?: boolean;
  /** 用于把 guide 间的相对 md 链接指向站点技能页 */
  skillBase?: string;
}

/** 生成稳定锚点 id（保留中文） */
function slugify(text: string): string {
  return (
    text
      .trim()
      .toLowerCase()
      .replace(/[`*_~[\]()]/g, "")
      .replace(/[^\p{Letter}\p{Number}\u4e00-\u9fa5]+/gu, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "section"
  );
}

export function createRenderer(highlighter: Highlighter) {
  const md = new MarkdownIt({
    html: true,
    linkify: true,
    typographer: false,
  });

  md.use(anchor, {
    slugify,
    permalink: anchor.permalink.linkInsideHeader({
      symbol: "#",
      placement: "before",
      class: "heading-anchor",
      ariaHidden: false,
    }),
    level: [2, 3, 4],
  });

  // 代码块高亮
  md.renderer.rules.fence = (tokens, idx) => {
    const token = tokens[idx];
    const info = token.info.trim();
    const rawLang = info.split(/\s+/)[0] ?? "";
    const lang = LANG_ALIAS[rawLang.toLowerCase()] ?? LANG_ALIAS[rawLang] ?? rawLang.toLowerCase();
    const code = token.content;
    const title = info
      .slice(rawLang.length)
      .trim()
      .replace(/^\[|\]$/g, "");

    let highlighted: string;
    if (lang && highlighter.getLoadedLanguages().includes(lang)) {
      highlighted = highlighter.codeToHtml(code, {
        lang,
        theme: "github-dark",
        transformers: [],
      });
    } else {
      highlighted = `<pre class="shiki-plain"><code>${md.utils.escapeHtml(code)}</code></pre>`;
    }

    const label = title || lang || "text";
    return `<figure class="code-block" data-lang="${md.utils.escapeHtml(label)}">
<figcaption><span>${md.utils.escapeHtml(label)}</span><button class="copy-btn" type="button" data-copy>复制</button></figcaption>
${highlighted}
</figure>`;
  };

  // 表格包裹，支持横向滚动
  const defaultTableOpen = md.renderer.rules.table_open;
  md.renderer.rules.table_open = (tokens, idx, options, env, self) => {
    const inner = defaultTableOpen
      ? defaultTableOpen(tokens, idx, options, env, self)
      : self.renderToken(tokens, idx, options);
    return `<div class="table-wrap">${inner}`;
  };
  const defaultTableClose = md.renderer.rules.table_close;
  md.renderer.rules.table_close = (tokens, idx, options, env, self) => {
    const inner = defaultTableClose
      ? defaultTableClose(tokens, idx, options, env, self)
      : self.renderToken(tokens, idx, options);
    return `${inner}</div>`;
  };

  return {
    render(text: string, opts: RenderOptions = {}): RenderResult {
      const { rewriteImages = true, skillBase = `${BASE}skills` } = opts;
      const env: Record<string, unknown> = {};
      const tokens = md.parse(text, env);

      const headings: Heading[] = [];
      for (let i = 0; i < tokens.length; i += 1) {
        const t = tokens[i];
        if (t.type !== "heading_open") continue;
        const inline = tokens[i + 1];
        const level = Number(t.tag.slice(1));
        const title = inline?.content?.replace(/\s+/g, " ").trim() ?? "";
        const id = (t.attrGet("id") as string | undefined) ?? slugify(title);
        if (!t.attrGet("id")) t.attrSet("id", id);
        headings.push({ level, text: title, id });
      }

      let html = md.renderer.render(tokens, md.options, env);

      if (rewriteImages) {
        html = html.replace(
          /(<img[^>]+src=")(?:\.\.\/)+images\/([^".]+)\.(?:png|jpe?g|gif)(")/g,
          (_m, pre, slug, post) => `${pre}${BASE}images/${slug}.webp${post}`,
        );
      }

      // 目录页与示例页（必须先于下面的同级链接规则，否则 skills.md 会被当作技能 slug）
      html = html.replace(
        /(<a[^>]+href=")(?:\.\.\/)*skills\.md(")/g,
        (_m, pre, post) => `${pre}${BASE}skills/${post}`,
      );
      html = html.replace(
        /(<a[^>]+href=")(?:\.\.\/)*examples\.md(")/g,
        (_m, pre, post) => `${pre}${BASE}docs/examples/${post}`,
      );

      // guide 之间的同级链接 → 站点技能页
      html = html.replace(
        /(<a[^>]+href=")(?!https?:|\/|#|mailto:)(?!(?:skills|examples)\.md)([a-z0-9][a-z0-9-]*)\.md(")/g,
        (_m, pre, slug, post) => `${pre}${skillBase}/${slug}/${post}`,
      );
      html = html.replace(
        /(<a[^>]+href=")(?:\.\.\/)+skills\/([^/"]+)\/SKILL\.md(")/g,
        (_m, pre, slug, post) => `${pre}${skillBase}/${slug}/${post}`,
      );

      // 外链新窗口
      html = html.replace(/<a ([^>]*?)href="(https?:\/\/[^"]+)"([^>]*)>/g, (m, pre, href, post) => {
        if (pre.includes("target=") || post.includes("target=")) return m;
        return `<a ${pre}href="${href}" target="_blank" rel="noopener noreferrer"${post}>`;
      });

      return { html, headings };
    },
  };
}

export type Renderer = ReturnType<typeof createRenderer>;
