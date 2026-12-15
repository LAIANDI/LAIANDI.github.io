(() => {
  const nav = document.querySelector("#page-header.full_page #nav");
  const menus = nav && nav.querySelector("#menus");
  if (!nav || !menus || nav.querySelector(".nav-drawer-wrap")) return;

  const primary = [];
  const secondary = [];

  menus.querySelectorAll(".menus_items > .menus_item").forEach(item => {
    const direct = item.querySelector(":scope > a.site-page");
    if (direct) {
      primary.push({
        href: direct.getAttribute("href") || "/",
        text: direct.textContent.trim()
      });
    }
    item.querySelectorAll(":scope > .menus_item_child a.site-page").forEach(link => {
      secondary.push({
        href: link.getAttribute("href") || "#",
        text: link.textContent.trim()
      });
    });
  });

  const normalizePath = value => {
    const clean = String(value || "").split("#")[0].split("?")[0];
    if (!clean || clean === "/") return "/";
    return clean.replace(/\/+$/, "");
  };

  const currentPath = normalizePath(window.location.pathname);
  const isActive = href => {
    const target = normalizePath(href);
    return target === "/" ? currentPath === "/" : currentPath === target || currentPath.startsWith(`${target}/`);
  };

  const wrap = document.createElement("div");
  wrap.className = "nav-drawer-wrap";

  const trigger = document.createElement("button");
  trigger.className = "nav-drawer-toggle";
  trigger.type = "button";
  trigger.setAttribute("aria-label", "打开导航菜单");
  trigger.setAttribute("aria-haspopup", "true");
  trigger.setAttribute("aria-expanded", "false");
  trigger.setAttribute("aria-controls", "nav-drawer-panel");

  const icon = document.createElement("span");
  icon.className = "nav-drawer-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.innerHTML = "<i></i><i></i><i></i>";
  trigger.appendChild(icon);

  const panel = document.createElement("div");
  panel.className = "nav-drawer";
  panel.id = "nav-drawer-panel";

  const makeLink = item => {
    const link = document.createElement("a");
    link.className = "nav-drawer-link";
    link.href = item.href;
    link.textContent = item.text;
    if (isActive(item.href)) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
    link.addEventListener("click", close);
    return link;
  };

  const primaryGrid = document.createElement("div");
  primaryGrid.className = "nav-drawer-grid";

  const searchButton = document.createElement("button");
  searchButton.type = "button";
  searchButton.className = "nav-drawer-link nav-drawer-search";
  searchButton.textContent = "搜索";
  searchButton.addEventListener("click", () => {
    close();
    const target = document.querySelector("#search-button .site-page");
    if (target) target.click();
  });

  primaryGrid.appendChild(searchButton);
  primary.forEach(item => primaryGrid.appendChild(makeLink(item)));
  panel.appendChild(primaryGrid);

  if (secondary.length) {
    const divider = document.createElement("div");
    divider.className = "nav-drawer-divider";
    panel.appendChild(divider);

    const secondaryGrid = document.createElement("div");
    secondaryGrid.className = "nav-drawer-grid";
    secondary.forEach(item => secondaryGrid.appendChild(makeLink(item)));
    panel.appendChild(secondaryGrid);
  }

  wrap.append(trigger, panel);
  menus.appendChild(wrap);

  function setOpen(open) {
    wrap.classList.toggle("open", open);
    trigger.setAttribute("aria-expanded", String(open));
  }

  function close() {
    setOpen(false);
  }

  let openedByHover = false;

  trigger.addEventListener("click", event => {
    event.stopPropagation();
    if (event.detail === 0 || openedByHover) {
      setOpen(true);
    } else {
      setOpen(!wrap.classList.contains("open"));
    }
  });

  wrap.addEventListener("pointerenter", event => {
    if (event.pointerType === "mouse") {
      openedByHover = true;
      setOpen(true);
    }
  });

  wrap.addEventListener("pointerleave", event => {
    if (event.pointerType !== "mouse") return;
    openedByHover = false;
    const active = document.activeElement;
    const keyboardFocus = wrap.contains(active) && active.matches(":focus-visible");
    if (!keyboardFocus) setOpen(false);
  });

  wrap.addEventListener("focusin", () => setOpen(true));
  wrap.addEventListener("focusout", event => {
    if (!wrap.contains(event.relatedTarget)) setOpen(false);
  });

  document.addEventListener("click", event => {
    if (!wrap.contains(event.target)) setOpen(false);
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") setOpen(false);
  });
})();
