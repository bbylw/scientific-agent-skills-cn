/** 技能总览页：搜索（双输入同步）+ 目录滚动高亮 */
import { setupSharedChrome } from "./mobile";

const inputs = Array.from(
  document.querySelectorAll<HTMLInputElement>("[data-search-input], [data-search-input-top]"),
);
const empty = document.querySelector<HTMLElement>("[data-empty]");
const countEl = document.querySelector<HTMLElement>("[data-count]");
const rows = Array.from(document.querySelectorAll<HTMLElement>("[data-row]"));
const groups = Array.from(document.querySelectorAll<HTMLElement>("[data-group]"));
const tocLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>("[data-toc-link]"));

function apply(keyword: string, source?: HTMLInputElement): void {
  if (source) {
    for (const el of inputs) if (el !== source) el.value = keyword;
  }
  const kw = keyword.trim().toLowerCase();
  const parts = kw.split(/\s+/).filter(Boolean);
  let visible = 0;
  for (const row of rows) {
    const hay = row.dataset["search"] ?? "";
    const show = parts.every((part) => hay.includes(part));
    row.hidden = !show;
    if (show) visible += 1;
  }
  for (const g of groups) {
    g.hidden = !g.querySelector("[data-row]:not([hidden])");
  }
  if (empty) empty.hidden = visible > 0;
  if (countEl) countEl.textContent = kw ? `找到 ${visible} 个技能` : "";
  const qs = kw ? `?q=${encodeURIComponent(keyword.trim())}` : "";
  history.replaceState(null, "", qs ? qs : location.pathname);
}

let timer: number | undefined;
for (const input of inputs) {
  input.addEventListener("input", () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => apply(input.value, input), 90);
  });
}

const q = new URLSearchParams(location.search).get("q") ?? "";
if (q) {
  for (const el of inputs) el.value = q;
  apply(q);
}

setupSharedChrome();

// 快捷键：/ 聚焦第一个可见搜索框
document.addEventListener("keydown", (e) => {
  if (e.key === "/" && document.activeElement?.tagName !== "INPUT") {
    e.preventDefault();
    const target = inputs.find((el) => el.offsetParent !== null) ?? inputs[0];
    target?.focus();
  }
});

// 目录滚动高亮：当前小节
if (tocLinks.length && "IntersectionObserver" in window) {
  const byId = new Map(tocLinks.map((a) => [a.dataset["tocLink"], a]));
  const observer = new IntersectionObserver(
    (entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        const id = en.target.id;
        const link = byId.get(id);
        if (!link) continue;
        for (const a of tocLinks) a.classList.toggle("active", a === link);
        // 所在领域也高亮
        const cat = link.closest(".toc-cat")?.querySelector(":scope > a");
        if (cat) cat.classList.add("active");
      }
    },
    { rootMargin: "-96px 0px -70% 0px", threshold: 0 },
  );
  for (const el of document.querySelectorAll(".index-group, .index-group h3")) {
    observer.observe(el);
  }
}
