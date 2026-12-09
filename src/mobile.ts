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

export function setupSharedChrome(): void {
  setupMobileNav();
  setupBackTop();
}
