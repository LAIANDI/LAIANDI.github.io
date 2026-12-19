(() => {
  const nav = document.querySelector("#page-header #nav");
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

  const inlineLabels = ["归档", "标签", "分类", "关于"];
  const allItems = [...primary, ...secondary];
  const inlineItems = inlineLabels
    .map(label => allItems.find(item => item.text === label))
    .filter(Boolean);

  if (inlineItems.length) {
    const inline = document.createElement("nav");
    inline.className = "nav-inline";
    inline.setAttribute("aria-label", "主要导航");

    inlineItems.forEach(item => {
      const link = document.createElement("a");
      link.className = "site-page nav-inline-link";
      link.href = item.href;
      link.textContent = item.text;
      if (isActive(item.href)) {
        link.classList.add("active");
        link.setAttribute("aria-current", "page");
      }
      inline.appendChild(link);
    });

    menus.insertBefore(inline, menus.firstChild);
  }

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

  const panel = document.createElement("nav");
  panel.className = "nav-drawer";
  panel.id = "nav-drawer-panel";
  panel.setAttribute("aria-label", "站内导航");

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

  const searchButton = document.createElement("button");
  searchButton.type = "button";
  searchButton.className = "nav-drawer-search";
  searchButton.innerHTML = '<span>搜索</span><i class="fas fa-search" aria-hidden="true"></i>';
  searchButton.addEventListener("click", () => {
    close();
    const target = document.querySelector("#search-button .site-page");
    if (target) target.click();
  });
  panel.appendChild(searchButton);

  const makeSection = (labelText, items) => {
    const section = document.createElement("div");
    section.className = "nav-drawer-section";

    const label = document.createElement("span");
    label.className = "nav-drawer-label";
    label.textContent = labelText;
    section.appendChild(label);

    items.forEach(item => section.appendChild(makeLink(item)));
    return section;
  };

  const sections = document.createElement("div");
  sections.className = "nav-drawer-sections";
  sections.appendChild(makeSection("浏览", primary));
  if (secondary.length) sections.appendChild(makeSection("更多", secondary));
  panel.appendChild(sections);

  wrap.append(trigger, panel);
  menus.appendChild(wrap);

  function setOpen(open) {
    wrap.classList.toggle("open", open);
    trigger.setAttribute("aria-expanded", String(open));
    if (!open) cancelHoverClose();
  }

  function close() {
    setOpen(false);
  }

  let openedByHover = false;
  let lastPointerType = "mouse";
  let hoverCloseTimer = null;

  function cancelHoverClose() {
    if (hoverCloseTimer) {
      window.clearTimeout(hoverCloseTimer);
      hoverCloseTimer = null;
    }
  }

  function scheduleHoverClose() {
    cancelHoverClose();
    hoverCloseTimer = window.setTimeout(() => {
      hoverCloseTimer = null;
      if (wrap.matches(":hover")) return;
      const active = document.activeElement;
      const keyboardFocus = wrap.contains(active) && active.matches(":focus-visible");
      if (!keyboardFocus) setOpen(false);
    }, 180);
  }

  trigger.addEventListener("pointerdown", event => {
    lastPointerType = event.pointerType || "mouse";
  });

  trigger.addEventListener("click", event => {
    event.stopPropagation();
    cancelHoverClose();
    if (event.detail === 0) {
      setOpen(true);
    } else if (lastPointerType === "mouse" && openedByHover) {
      setOpen(true);
    } else {
      setOpen(!wrap.classList.contains("open"));
    }
  });

  const handleHoverEnter = event => {
    if (event.type === "pointerenter" && event.pointerType && event.pointerType !== "mouse") return;
    cancelHoverClose();
    openedByHover = true;
    setOpen(true);
  };

  const handleHoverLeave = event => {
    if (event.type === "pointerleave" && event.pointerType && event.pointerType !== "mouse") return;
    openedByHover = false;
    scheduleHoverClose();
  };

  wrap.addEventListener("pointerenter", handleHoverEnter);
  wrap.addEventListener("mouseenter", handleHoverEnter);
  wrap.addEventListener("pointerleave", handleHoverLeave);
  wrap.addEventListener("mouseleave", handleHoverLeave);

  wrap.addEventListener("focusin", () => {
    cancelHoverClose();
    setOpen(true);
  });
  wrap.addEventListener("focusout", event => {
    if (!wrap.contains(event.relatedTarget)) scheduleHoverClose();
  });

  document.addEventListener("click", event => {
    if (!wrap.contains(event.target)) setOpen(false);
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") setOpen(false);
  });
})();
