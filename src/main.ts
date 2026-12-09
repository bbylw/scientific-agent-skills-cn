/** 首页交互：滚动显现、锚点平滑滚动、导航状态 */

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
  const onScroll = (): void => {
    nav.classList.toggle("shadow-[0_8px_40px_rgba(0,0,0,0.5)]", window.scrollY > 20);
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
