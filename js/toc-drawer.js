(() => {
  const toc = document.getElementById("card-toc");
  if (!toc) return;

  const toggle = document.getElementById("mobile-toc-button");
  const drawerQuery = window.matchMedia("(max-width: 1199px)");

  const syncExpanded = () => {
    if (!toggle) return;
    toggle.setAttribute("aria-expanded", String(drawerQuery.matches && toc.classList.contains("open")));
  };

  const closeDrawer = () => {
    // The theme closes the drawer itself below 900px. Sync on every close
    // path, including that one, rather than returning early.
    if (toc.classList.contains("open")) toc.classList.remove("open");
    syncExpanded();
  };

  if (toggle) toggle.setAttribute("aria-expanded", "false");

  document.addEventListener("click", event => {
    if (event.target.closest("#mobile-toc-button")) {
      // The theme switches the drawer first; read the resulting state.
      syncExpanded();
      return;
    }
    if (!drawerQuery.matches) return;
    if (event.target.closest("#card-toc .toc-link") || !event.target.closest("#card-toc")) {
      closeDrawer();
    }
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeDrawer();
  });

  if (drawerQuery.addEventListener) {
    drawerQuery.addEventListener("change", closeDrawer);
  } else {
    drawerQuery.addListener(closeDrawer);
  }
})();
