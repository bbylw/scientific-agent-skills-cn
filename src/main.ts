/** 首页交互：滚动显现、锚点平滑滚动、导航状态 */
import { setupSharedChrome } from "./mobile";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function setupReveal(): void {
  const items = document.querySelectorAll<HTMLElement>(".reveal");
  if (!items.length) return;
  if (reduceMotion || typeof IntersectionObserver === "undefined") {
    items.forEach((el) => el.classList.add("visible"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12, rootMargin: "0px 0px -60px 0px" },
  );
  items.forEach((el) => io.observe(el));
}

function setupSmoothScroll(): void {
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");
      if (!href || href === "#") return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      history.replaceState(null, "", href);
    });
  });
}

function setupNavShadow(): void {
  const nav = document.querySelector<HTMLElement>("nav");
  if (!nav) return;
  // 用 CSS 中已定义的 .scrolled 类切换阴影；不要在 JS 里写 Tailwind 任意值类名，
  // 那类类名只会在 HTML 中出现时被生成，JS 字符串里的写法不会进 CSS。
  nav.classList.add("site-nav");
  const onScroll = (): void => {
    nav.classList.toggle("scrolled", window.scrollY > 20);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

function setupCountUp(): void {
  const nodes = document.querySelectorAll<HTMLElement>("[data-count]");
  if (!nodes.length) return;
  if (reduceMotion || typeof IntersectionObserver === "undefined") return;
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        const target = Number(el.dataset["count"] ?? 0);
        if (!target) continue;
        const start = performance.now();
        const duration = 900;
        const tick = (now: number): void => {
          const p = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = String(Math.round(target * eased));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        io.unobserve(el);
      }
    },
    { threshold: 0.5 },
  );
  nodes.forEach((n) => io.observe(n));
}

setupReveal();
setupSmoothScroll();
setupNavShadow();
setupCountUp();
setupSharedChrome();
