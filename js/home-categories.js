(() => {
  const makeHead = (titleText, subtitleText, className) => {
    const head = document.createElement("div");
    head.className = className;
    const title = document.createElement("span");
    title.className = `${className}-title`;
    title.textContent = titleText;
    const subtitle = document.createElement("span");
    subtitle.className = `${className}-sub`;
    subtitle.textContent = subtitleText;
    head.append(title, subtitle);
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
      zjy: "/img/2.png"
    };

    const section = document.createElement("section");
    section.className = "home-categories";
    section.appendChild(makeHead("分类", "按方向浏览文章", "home-categories-head"));

    const grid = document.createElement("div");
    grid.className = "home-categories-grid";

    for (const link of links) {
      const name = link.querySelector(".card-category-list-name")?.textContent.trim() || "";
      const count = link.querySelector(".card-category-list-count")?.textContent.trim() || "";
      if (!name) continue;

      const card = document.createElement("a");
      card.className = "home-category-card";
      card.href = link.getAttribute("href") || "#";
      card.style.backgroundImage = `url('${covers[name.toLowerCase()] || "/img/2.png"}')`;

      const info = document.createElement("span");
      info.className = "home-category-info";

      const nameEl = document.createElement("span");
      nameEl.className = "home-category-name";
      nameEl.textContent = name;

      const countEl = document.createElement("span");
      countEl.className = "home-category-count";
      countEl.textContent = count ? `${count} 篇` : "";

      info.append(nameEl, countEl);
      card.appendChild(info);
      grid.appendChild(card);
    }

    section.appendChild(grid);
    recent.insertBefore(section, recent.firstChild);
  };

  const buildFeatured = recent => {
    const items = Array.from(recent.querySelectorAll(".recent-post-item"));
    if (!items.length) return;

    const featured = items.filter(item => item.querySelector(".article-title .sticky"));
    const chosen = featured.length ? featured : items.slice(0, 6);

    const pinned = chosen.find(item =>
      item.querySelector(".article-title")?.getAttribute("href")?.includes("cve-2021-3156")
    );
    if (pinned) pinned.parentNode.prepend(pinned);

    const adctf = chosen.find(item =>
      item.querySelector(".article-title")?.getAttribute("href")?.includes("adctf2026-pwn-authoring")
    );
    if (adctf) {
      if (pinned) pinned.parentNode.insertBefore(adctf, pinned.nextSibling);
      else adctf.parentNode.prepend(adctf);
    }

    for (const item of items) {
      if (!chosen.includes(item)) item.remove();
    }

    const list = recent.querySelector(".recent-post-items");
    if (list) {
      recent.insertBefore(
        makeHead("推荐阅读", featured.length ? "置顶与精选文章" : "先看看这几篇", "home-featured-head"),
        list
      );
    }

    document.getElementById("pagination")?.remove();
    recent.classList.add("home-featured");
  };

  const init = () => {
    const isHome = location.pathname === "/" || location.pathname === "/index.html";
    const recent = document.getElementById("recent-posts");
    if (!isHome || !recent || recent.querySelector(".home-categories")) return;

    const categoryList = document.getElementById("aside-cat-list");
    if (categoryList) buildCategories(recent, categoryList);
    buildFeatured(recent);
  };

  init();
  document.addEventListener("pjax:complete", init);
})();
