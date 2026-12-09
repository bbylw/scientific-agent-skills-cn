/** 技能总览页：搜索 + 分类筛选 */
import { setupSharedChrome } from "./mobile";

const grid = document.querySelector<HTMLElement>("[data-grid]");
const input = document.querySelector<HTMLInputElement>("[data-search-input]");
const chips = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-chips] .chip"));
const empty = document.querySelector<HTMLElement>("[data-empty]");

const cards = grid
  ? Array.from(grid.querySelectorAll<HTMLElement>(".skill-card")).map((el) => ({
      el,
      section: el.dataset["section"] ?? "",
      search: el.dataset["search"] ?? "",
    }))
  : [];

let activeSection = "";
let keyword = "";

function apply(): void {
  const kw = keyword.trim().toLowerCase();
  let visible = 0;
  for (const c of cards) {
    const okSection = !activeSection || c.section === activeSection;
    const okKeyword =
      !kw ||
      c.search.includes(kw) ||
      // 支持多个关键词同时匹配
      kw.split(/\s+/).every((part) => c.search.includes(part));
    const show = okSection && okKeyword;
    c.el.hidden = !show;
    if (show) visible += 1;
  }
  if (empty) empty.hidden = visible > 0;
  syncUrl();
}

function syncUrl(): void {
  const params = new URLSearchParams();
  if (keyword.trim()) params.set("q", keyword.trim());
  if (activeSection) params.set("section", activeSection);
  const qs = params.toString();
  history.replaceState(null, "", qs ? `?${qs}` : location.pathname);
}

function setSection(section: string): void {
  activeSection = section;
  for (const chip of chips) {
    chip.setAttribute("aria-pressed", String(chip.dataset["section"] === section));
  }
  apply();
}

let timer: number | undefined;
input?.addEventListener("input", () => {
  window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    keyword = input.value;
    apply();
  }, 90);
});

for (const chip of chips) {
  chip.addEventListener("click", () => setSection(chip.dataset["section"] ?? ""));
}

// 从 URL 还原状态
const params = new URLSearchParams(location.search);
const q = params.get("q") ?? "";
const section = params.get("section") ?? "";
if (q && input) {
  input.value = q;
  keyword = q;
}
if (section) setSection(section);
else setSection("");

setupSharedChrome();

// 快捷键：/ 聚焦搜索
document.addEventListener("keydown", (e) => {
  if (e.key === "/" && document.activeElement?.tagName !== "INPUT") {
    e.preventDefault();
    input?.focus();
  }
});
