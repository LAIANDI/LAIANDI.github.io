(() => {
  const makeHead = (titleText, subtitleText, className) => {
    const head = document.createElement("div");
    head.className = className;
    const title = document.createElement("span");
    title.className = `${className}-title`;
    title.textContent = titleText;
    head.appendChild(title);
    if (subtitleText) {
      const subtitle = document.createElement("span");
      subtitle.className = `${className}-sub`;
      subtitle.textContent = subtitleText;
      head.appendChild(subtitle);
    }
    return head;
  };

  const buildCategories = (recent, categoryList) => {
    const links = Array.from(categoryList.querySelectorAll("a.card-category-list-link"));
    if (!links.length) return;

    const covers = {
      android: "/img/android/uncrackable-level1/03-success.png",
      blog: "/img/redhouse.png",
      ctf: "/img/ctf-mashiro-cover.jpg",
      cve: "/img/cve/cve-2021-3156/05-root.png",
      zjy: "/img/2.png",
      "小项目": "/img/opencode-session-toc/category.jpg"
    };

    const section = document.createElement("section");
    section.className = "home-categories";
    section.appendChild(makeHead("分类", "", "home-categories-head"));

    const grid = document.createElement("div");
    grid.className = "home-categories-grid";

    for (const link of links) {
      const name = link.querySelector(".card-category-list-name")?.textContent.trim() || "";
      const count = link.querySelector(".card-category-list-count")?.textContent.trim() || "";
      if (!name) continue;

      const card = document.createElement("a");
      card.className = "home-category-card";
      card.href = link.getAttribute("href") || "#";

      const image = document.createElement("span");
      image.className = "home-category-image";
      image.style.backgroundImage = `url('${covers[name.toLowerCase()] || "/img/2.png"}')`;

      const info = document.createElement("span");
      info.className = "home-category-info";

      const nameEl = document.createElement("span");
      nameEl.className = "home-category-name";
      nameEl.textContent = name;

      const countEl = document.createElement("span");
      countEl.className = "home-category-count";
      countEl.textContent = count ? `${count} 篇` : "";

      info.append(nameEl, countEl);
      card.append(image, info);
      grid.appendChild(card);
    }

    section.appendChild(grid);
    recent.insertBefore(section, recent.firstChild);
  };

  const buildFeatured = recent => {
    const items = Array.from(recent.querySelectorAll(".recent-post-item"));
    if (!items.length) return [];

    const hrefOf = item => item.querySelector(".article-title")?.getAttribute("href") || "";
    const pinnedSlugs = ["cve-2021-3156", "adctf2026-pwn-authoring", "cve-2022-0847"];
    const featured = items.filter(item => item.querySelector(".article-title .sticky"));
    const ordered = [...featured].sort((a, b) => {
      const aIndex = pinnedSlugs.findIndex(slug => hrefOf(a).includes(slug));
      const bIndex = pinnedSlugs.findIndex(slug => hrefOf(b).includes(slug));
      return (aIndex === -1 ? pinnedSlugs.length : aIndex) - (bIndex === -1 ? pinnedSlugs.length : bIndex);
    });
    const chosen = (featured.length ? ordered : items).slice(0, 4);

    for (const item of items) {
      if (!chosen.includes(item)) item.remove();
    }

    const list = recent.querySelector(".recent-post-items");
    if (list) {
      for (const item of chosen) list.appendChild(item);

      const head = makeHead("推荐阅读", "", "home-featured-head");
      head.querySelector(".home-featured-head-sub")?.remove();
      recent.insertBefore(head, list);

      const foot = document.createElement("div");
      foot.className = "home-featured-foot";

      const more = document.createElement("a");
      more.className = "home-featured-more";
      more.href = "/recommend/";

      const label = document.createElement("span");
      label.className = "home-featured-more-label";
      label.textContent = "查看全部推荐";

      const arrow = document.createElement("span");
      arrow.className = "home-featured-more-arrow";
      arrow.innerHTML = '<i class="fas fa-arrow-right"></i>';

      more.append(label, arrow);
      foot.appendChild(more);
      recent.appendChild(foot);
    }

    document.getElementById("pagination")?.remove();
    recent.classList.add("home-featured");
    return chosen;
  };

  const buildHeroFeature = item => {
    const siteInfo = document.querySelector("#page-header.full_page #site-info");
    if (!siteInfo) return;
    siteInfo.querySelector(".hero-feature")?.remove();

    const titleLink = item?.querySelector(".article-title");
    const href = titleLink?.getAttribute("href");
    const title = titleLink?.getAttribute("title")?.trim();
    if (!href || !title) return;

    const link = document.createElement("a");
    link.className = "hero-feature";
    link.href = href;

    const label = document.createElement("span");
    label.className = "hero-feature-label";
    label.textContent = "置顶精选";

    const titleEl = document.createElement("span");
    titleEl.className = "hero-feature-title";
    titleEl.textContent = title;

    const arrow = document.createElement("span");
    arrow.className = "hero-feature-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "→";

    link.append(label, titleEl, arrow);
    siteInfo.appendChild(link);
  };

  const buildChangelog = recent => {
    if (recent.dataset.changelogMounted) return;
    recent.dataset.changelogMounted = "1";

    fetch("/changelog.json", { cache: "no-store" })
      .then(response => (response.ok ? response.json() : null))
      .then(data => {
        const entries = Array.isArray(data && data.entries) ? data.entries.slice(0, 2) : [];
        if (!entries.length) return;

        const section = document.createElement("section");
        section.className = "home-changelog";

        const head = document.createElement("div");
        head.className = "home-changelog-head";

        const title = document.createElement("span");
        title.className = "home-changelog-head-title";
        title.textContent = "更新日志";

        const more = document.createElement("a");
        more.className = "home-changelog-all";
        more.href = "/changelog/";
        more.textContent = "全部日志";

        head.append(title, more);

        const list = document.createElement("div");
        list.className = "home-changelog-list";

        for (const entry of entries) {
          const item = document.createElement("article");
          item.className = "home-changelog-item";

          const meta = document.createElement("div");
          meta.className = "home-changelog-meta";

          const date = document.createElement("time");
          date.className = "home-changelog-date";
          date.dateTime = entry.date || "";
          date.textContent = (entry.date || "").replace(/-/g, ".");

          const tag = document.createElement("span");
          tag.className = "home-changelog-tag";
          tag.textContent = entry.tag || "更新";
          meta.append(date, tag);

          const body = document.createElement("div");
          body.className = "home-changelog-body";

          const titleEl = document.createElement("div");
          titleEl.className = "home-changelog-title";
          titleEl.textContent = entry.title || "";

          const summaryEl = document.createElement("p");
          summaryEl.className = "home-changelog-summary";
          summaryEl.textContent = entry.summary || "";

          body.append(titleEl, summaryEl);
          item.append(meta, body);
          list.appendChild(item);
        }

        section.append(head, list);

        const foot = recent.querySelector(".home-featured-foot");
        if (foot && foot.parentNode === recent) recent.insertBefore(section, foot.nextSibling);
        else recent.appendChild(section);
      })
      .catch(() => {});
  };

  const init = () => {
    const isHome = location.pathname === "/" || location.pathname === "/index.html";
    document.body.classList.toggle("is-home", isHome);
    const recent = document.getElementById("recent-posts");
    if (!isHome || !recent || recent.querySelector(".home-categories")) return;

    const categoryList = document.getElementById("aside-cat-list");
    if (categoryList) buildCategories(recent, categoryList);
    const featured = buildFeatured(recent);
    buildHeroFeature(featured[0]);
    buildChangelog(recent);
    document.querySelector("#aside-content .card-categories")?.remove();
  };

  init();
  document.addEventListener("pjax:complete", init);
})();
