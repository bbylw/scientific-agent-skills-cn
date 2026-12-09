/** 技能总览页（文档式索引）：搜索过滤 */
import { setupSharedChrome } from "./mobile";

const input = document.querySelector<HTMLInputElement>("[data-search-input]");
const empty = document.querySelector<HTMLElement>("[data-empty]");
const rows = Array.from(document.querySelectorAll<HTMLElement>("[data-row]"));
const groups = Array.from(document.querySelectorAll<HTMLElement>("[data-group]"));

function apply(keyword: string): void {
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
    const anyVisible = g.querySelector("[data-row]:not([hidden])");
    g.hidden = !anyVisible;
  }
  if (empty) empty.hidden = visible > 0;
  const qs = kw ? `?q=${encodeURIComponent(keyword.trim())}` : "";
  history.replaceState(null, "", qs ? qs : location.pathname);
}

let timer: number | undefined;
input?.addEventListener("input", () => {
  window.clearTimeout(timer);
  timer = window.setTimeout(() => apply(input.value), 90);
});

// 从 URL 还原搜索词
const q = new URLSearchParams(location.search).get("q") ?? "";
if (q && input) {
  input.value = q;
  apply(q);
}

setupSharedChrome();

// 快捷键：/ 聚焦搜索
document.addEventListener("keydown", (e) => {
  if (e.key === "/" && document.activeElement?.tagName !== "INPUT") {
    e.preventDefault();
    input?.focus();
  }
});
