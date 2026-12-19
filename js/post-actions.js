(() => {
  const copyText = async text => {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (error) {
        // Fall back to a temporary selection when clipboard permission is unavailable.
      }
    }

    const input = document.createElement("textarea");
    input.value = text;
    input.setAttribute("readonly", "");
    input.style.position = "fixed";
    input.style.top = "0";
    input.style.left = "-9999px";
    input.style.opacity = "0";
    document.body.appendChild(input);
    input.select();
    input.setSelectionRange(0, text.length);

    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (error) {
      copied = false;
    }
    input.remove();
    return copied;
  };

  const attachCopyLink = () => {
    const post = document.querySelector("#body-wrap.post #post");
    if (!post) return;
    const footer = post.querySelector(".tag_share");
    if (!footer || footer.querySelector(".post-copy-link")) return;

    const actions = document.createElement("div");
    actions.className = "post-actions";

    const button = document.createElement("button");
    button.type = "button";
    button.className = "post-copy-link";
    button.setAttribute("aria-label", "复制本文链接");
    button.innerHTML = '<i class="fas fa-link" aria-hidden="true"></i><span>复制链接</span>';

    const status = document.createElement("span");
    status.className = "post-copy-status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");

    let resetTimer = null;
    button.addEventListener("click", async () => {
      const url = `${window.location.origin}${window.location.pathname}${window.location.search}`;
      const copied = await copyText(url);
      const label = button.querySelector("span");
      if (label) label.textContent = copied ? "已复制" : "复制链接";
      status.textContent = copied ? "文章链接已复制到剪贴板" : "自动复制失败，请手动复制地址栏链接";
      actions.classList.toggle("is-copied", copied);
      actions.classList.toggle("is-error", !copied);

      if (resetTimer) window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        if (label) label.textContent = "复制链接";
        status.textContent = "";
        actions.classList.remove("is-copied", "is-error");
      }, 2400);
    });

    actions.append(button, status);
    footer.appendChild(actions);
  };

  attachCopyLink();
  document.addEventListener("pjax:complete", attachCopyLink);
})();
