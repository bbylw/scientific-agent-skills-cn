/** 技能详情页交互：目录高亮、代码复制、参考资料懒加载 */
import { setupSharedChrome } from "./mobile";

/* ---------- 目录滚动高亮 ---------- */
function setupToc(): void {
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>("[data-toc-link]"));
  if (!links.length) return;

  const map = new Map<string, HTMLAnchorElement>();
  for (const a of links) {
    const id = a.dataset["tocLink"];
    if (id) map.set(id, a);
  }

  const targets: HTMLElement[] = [];
  for (const id of map.keys()) {
    const el = document.getElementById(id);
    if (el) targets.push(el);
  }
  if (!targets.length) return;

  let active: HTMLAnchorElement | null = null;
  const setActive = (id: string): void => {
    const link = map.get(id);
    if (!link || link === active) return;
    active?.classList.remove("active");
    link.classList.add("active");
    active = link;
    const box = link.closest(".toc");
    if (box && box.scrollHeight > box.clientHeight) {
      const lr = link.getBoundingClientRect();
      const br = box.getBoundingClientRect();
      if (lr.top < br.top || lr.bottom > br.bottom) {
        link.scrollIntoView({ block: "nearest" });
      }
    }
  };

  const onScroll = (): void => {
    const line = window.scrollY + 120;
    let current = targets[0];
    for (const t of targets) {
      if (t.offsetTop <= line) current = t;
      else break;
    }
    if (current) setActive(current.id);
  };

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

/* ---------- 代码复制 ---------- */
function setupCopy(): void {
  document.querySelectorAll<HTMLButtonElement>("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const figure = btn.closest("figure");
      const code = figure?.querySelector("code");
      if (!code) return;
      const text = code.textContent ?? "";
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      const original = btn.textContent;
      btn.textContent = "已复制";
      btn.classList.add("done");
      setTimeout(() => {
        btn.textContent = original;
        btn.classList.remove("done");
      }, 1600);
    });
  });
}

/* ---------- 参考资料懒加载 ---------- */
type RefPayload = Record<string, string>;

function setupRefs(): void {
  const host = document.querySelector<HTMLElement>("[data-refs]");
  if (!host) return;
  const slug = host.dataset["refs"];
  if (!slug) return;

  let cache: RefPayload | null = null;
  let loading: Promise<RefPayload> | null = null;

  const load = async (): Promise<RefPayload> => {
    if (cache) return cache;
    if (loading) return loading;
    loading = fetch(`${import.meta.env.BASE_URL}refs/${slug}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<RefPayload>) : {}))
      .then((data) => {
        cache = data;
        return data;
      })
      .catch(() => ({}));
    return loading;
  };

  host.querySelectorAll<HTMLDetailsElement>("details[data-ref]").forEach((details) => {
    const body = details.querySelector<HTMLElement>(".ref-body");
    if (!body) return;
    details.addEventListener("toggle", () => {
      if (!details.open || body.dataset["loaded"] === "1") return;
      const name = details.dataset["ref"];
      if (!name) return;
      void load().then((data) => {
        const html = data[name];
        body.innerHTML = html
          ? `<div class="prose">${html}</div>`
          : '<p style="color:#6a6a76">无法加载该参考文档。</p>';
        body.dataset["loaded"] = "1";
        setupCopyIn(body);
      });
    });
  });

  function setupCopyIn(scope: HTMLElement): void {
    scope.querySelectorAll<HTMLButtonElement>("[data-copy]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const code = btn.closest("figure")?.querySelector("code");
        if (!code) return;
        try {
          await navigator.clipboard.writeText(code.textContent ?? "");
          btn.textContent = "已复制";
          btn.classList.add("done");
          setTimeout(() => {
            btn.textContent = "复制";
            btn.classList.remove("done");
          }, 1600);
        } catch {
          /* 忽略 */
        }
      });
    });
  }
}

/* ---------- 目录折叠：桌面始终展开，窄屏默认收起 ---------- */
function setupTocDisclosure(): void {
  const boxes = Array.from(document.querySelectorAll<HTMLDetailsElement>("details.toc-details"));
  if (!boxes.length || typeof window.matchMedia !== "function") return;
  const narrow = window.matchMedia("(max-width: 1080px)");
  const sync = (): void => {
    for (const box of boxes) box.open = !narrow.matches;
  };
  sync();
  narrow.addEventListener("change", sync);
}

setupTocDisclosure();
setupToc();
setupCopy();
setupRefs();
setupSharedChrome();
