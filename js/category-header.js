(() => {
  const header = document.querySelector("#page-header.not-home-page");
  if (!header || !document.querySelector("#content-inner #recent-posts")) return;
  if (header.classList.contains("category-hero")) return;

  const info = header.querySelector("#page-site-info");
  const title = info && info.querySelector("#site-title");
  if (!info || !title) return;

  const descriptions = {
    CTF: "题目复盘、思路拆解与练习记录",
    CVE: "真实漏洞的复现、分析与防御思考",
    ANDROID: "Android 逆向分析与安全笔记",
    BLOG: "博客更新与站点折腾记录",
    ZJY: "只给一个人看的日常",
    "小项目": "一些顺手做的小工具和实验"
  };

  const name = title.textContent.trim();
  const description = descriptions[name] || "该分类下的全部文章";

  let countText = "";
  const currentPath = decodeURIComponent(window.location.pathname).replace(/\/+$/, "");
  const matchedLink = Array.from(document.querySelectorAll("#aside-cat-list a.card-category-list-link")).find(link => {
    const href = decodeURIComponent(link.getAttribute("href") || "").replace(/\/+$/, "");
    return href === currentPath;
  });
  const count = matchedLink && matchedLink.querySelector(".card-category-list-count");
  if (count) countText = count.textContent.trim();

  header.classList.add("category-hero");

  const eyebrow = document.createElement("span");
  eyebrow.className = "category-hero-eyebrow";
  eyebrow.textContent = "CATEGORY / 分类";

  const desc = document.createElement("p");
  desc.className = "category-hero-desc";
  desc.textContent = countText ? `共 ${countText} 篇文章 · ${description}` : description;

  info.insertBefore(eyebrow, title);
  info.appendChild(desc);
})();
