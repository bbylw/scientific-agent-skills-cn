/** 全站共享交互：移动端菜单、回到顶部 */

export function setupMobileNav(): void {
  document.querySelectorAll<HTMLButtonElement>("[data-nav-toggle]").forEach((btn) => {
    const panelId = btn.getAttribute("aria-controls");
    const panel = panelId ? document.getElementById(panelId) : null;
    if (!panel) return;
    btn.addEventListener("click", () => {
      const open = panel.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
    // 点击菜单内链接后收起
    panel.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        panel.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      });
    });
  });
}

export function setupBackTop(): void {
  if (document.querySelector(".back-top")) return;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "back-top";
  btn.setAttribute("aria-label", "回到顶部");
  btn.textContent = "↑";
  btn.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  });
  document.body.appendChild(btn);
  const onScroll = (): void => {
    btn.classList.toggle("show", window.scrollY > 600);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

/* ---------- 阅读辅助：进度条、字号、图片放大 ---------- */
const READ_KEY = "read-scale";
const READ_STEPS = [0.92, 1, 1.13, 1.28];

export function setupReadProgress(): void {
  if (document.querySelector(".read-progress")) return;
  const bar = document.createElement("div");
  bar.className = "read-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  let ticking = false;
  const update = (): void => {
    ticking = false;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    bar.style.transform = `scaleX(${p})`;
  };
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  update();
}

export function setupReadTools(): void {
  const host = document.querySelector<HTMLElement>("[data-read-tools]");
  if (!host) return;
  let scale = 1;
  try {
    const saved = Number(localStorage.getItem(READ_KEY));
    if (READ_STEPS.includes(saved)) scale = saved;
  } catch {
    /* 忽略 */
  }
  const apply = (v: number): void => {
    scale = v;
    document.documentElement.style.setProperty("--read-scale", String(v));
    host.querySelectorAll<HTMLButtonElement>("[data-read-size]").forEach((b) => {
      b.setAttribute("aria-pressed", String(Number(b.dataset["readSize"]) === v));
    });
    try {
      localStorage.setItem(READ_KEY, String(v));
    } catch {
      /* 忽略 */
    }
  };
  host.querySelectorAll<HTMLButtonElement>("[data-read-size]").forEach((b) => {
    b.addEventListener("click", () => apply(Number(b.dataset["readSize"]) || 1));
  });
  apply(scale);
}

export function setupImageZoom(): void {
  const imgs = document.querySelectorAll<HTMLImageElement>(".doc-hero img, .prose img");
  if (!imgs.length) return;
  let overlay: HTMLDivElement | null = null;
  const close = (): void => {
    overlay?.remove();
    overlay = null;
    document.body.classList.remove("img-open");
    document.removeEventListener("keydown", onKey);
  };
  const onKey = (e: KeyboardEvent): void => {
    if (e.key === "Escape") close();
  };
  imgs.forEach((img) => {
    img.style.touchAction = "manipulation";
    img.addEventListener("click", () => {
      overlay = document.createElement("div");
      overlay.className = "img-overlay";
      overlay.setAttribute("role", "dialog");
      overlay.setAttribute("aria-label", img.alt || "大图");
      const big = document.createElement("img");
      big.src = img.currentSrc || img.src;
      big.alt = img.alt;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "img-close";
      btn.setAttribute("aria-label", "关闭大图");
      btn.textContent = "✕";
      btn.addEventListener("click", close);
      overlay.append(big, btn);
      overlay.addEventListener("click", (e) => {
        if (e.target === overlay) close();
      });
      document.body.appendChild(overlay);
      document.body.classList.add("img-open");
      document.addEventListener("keydown", onKey);
      requestAnimationFrame(() => overlay?.classList.add("show"));
    });
  });
}

export function setupSharedChrome(): void {
  setupMobileNav();
  setupBackTop();
  setupReadProgress();
  setupReadTools();
  setupImageZoom();
}
