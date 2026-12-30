(() => {
  const PLAYLIST_URL = "/music/playlist.json";
  const STORAGE_KEY = "lad-blog-music-enabled-v3";
  const audio = new Audio();
  audio.preload = "metadata";
  audio.volume = 0.45;

  let tracks = [];
  let current = 0;
  let button = null;
  let hasSource = false;
  let resumeHandler = null;
  let enabled = true;

  const remember = value => {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch (_) {}
  };

  const recall = () => {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (_) {
      return null;
    }
  };

  enabled = recall() !== "0";

  const trackLabel = () => {
    const track = tracks[current];
    return track ? [track.title, track.artist].filter(Boolean).join(" - ") : "";
  };

  const updateButton = () => {
    if (!button) return;
    const playing = !audio.paused && !audio.ended;
    const pending = enabled && resumeHandler !== null;
    button.classList.toggle("playing", playing);
    button.classList.toggle("enabled", enabled && !pending);
    button.classList.toggle("pending", pending);
    button.setAttribute(
      "aria-label",
      pending ? "播放背景音乐" : enabled ? "关闭背景音乐" : "开启背景音乐"
    );
    button.setAttribute("aria-pressed", String(enabled && !pending));
    button.title = [
      trackLabel(),
      pending || !enabled ? "点击播放背景音乐" : "点击关闭背景音乐"
    ].filter(Boolean).join(" · ");
  };

  const stopResumeHandler = () => {
    if (!resumeHandler) return;
    window.removeEventListener("pointerdown", resumeHandler);
    window.removeEventListener("keydown", resumeHandler);
    resumeHandler = null;
    updateButton();
  };

  const attachTrack = () => {
    if (!tracks.length) return;
    const track = tracks[current];
    audio.src = track.src;
    hasSource = true;
    updateButton();
  };

  const tryPlay = (rememberState = true) => {
    if (!enabled) return Promise.resolve(false);
    if (!hasSource) attachTrack();
    return audio
      .play()
      .then(() => {
        if (!enabled) {
          audio.pause();
          updateButton();
          return false;
        }
        stopResumeHandler();
        if (rememberState) remember("1");
        updateButton();
        return true;
      })
      .catch(() => {
        updateButton();
        return false;
      });
  };

  const playTrack = () => {
    attachTrack();
    return tryPlay();
  };

  const resumeAfterGesture = () => {
    if (resumeHandler || !enabled) return;
    resumeHandler = event => {
      if (
        event.target instanceof Element &&
        event.target.closest("#bg-music-toggle")
      ) {
        return;
      }
      stopResumeHandler();
      playTrack().then(played => {
        if (!played && enabled) resumeAfterGesture();
      });
    };
    window.addEventListener("pointerdown", resumeHandler);
    window.addEventListener("keydown", resumeHandler);
    updateButton();
  };

  const toggle = () => {
    if (!tracks.length) return;
    if (enabled && !resumeHandler) {
      enabled = false;
      stopResumeHandler();
      remember("0");
      audio.pause();
      updateButton();
      return;
    }
    enabled = true;
    stopResumeHandler();
    updateButton();
    playTrack().then(played => {
      if (!played && enabled) resumeAfterGesture();
    });
  };

  const resolveTrack = async track => {
    if (!track) return null;
    const local = typeof track.local === "string" ? track.local : "";
    const remote = typeof track.src === "string" ? track.src : "";
    if (local) {
      const available = await fetch(local, { method: "HEAD", cache: "no-store" })
        .then(response => response.ok)
        .catch(() => false);
      if (available) return { ...track, src: local };
    }
    return remote ? { ...track, src: remote } : null;
  };

  fetch(PLAYLIST_URL, { cache: "no-store" })
    .then(response => (response.ok ? response.json() : null))
    .then(async data => {
      const candidates = Array.isArray(data && data.tracks) ? data.tracks : [];
      const resolved = await Promise.all(candidates.map(resolveTrack));
      tracks = resolved.filter(Boolean);
      if (!tracks.length) return;

      button = document.createElement("button");
      button.id = "bg-music-toggle";
      button.className = "music-toggle";
      button.type = "button";
      button.innerHTML = '<span class="music-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>';
      button.addEventListener("click", toggle);
      document.body.appendChild(button);

      audio.addEventListener("play", updateButton);
      audio.addEventListener("pause", updateButton);
      audio.addEventListener("ended", () => {
        if (tracks.length <= 1) return;
        current = (current + 1) % tracks.length;
        playTrack().then(played => {
          if (!played && enabled) resumeAfterGesture();
        });
      });
      audio.addEventListener("error", () => {
        if (button) {
          button.remove();
          button = null;
        }
        stopResumeHandler();
      });

      if (tracks.length === 1) {
        audio.loop = true;
      }

      updateButton();

      if (enabled) {
        attachTrack();
        tryPlay(false).then(played => {
          if (!played && enabled) resumeAfterGesture();
        });
      }

      const tryWeChat = () => {
        if (!enabled || !audio.paused) return;
        tryPlay(false).then(played => {
          if (!played && enabled) resumeAfterGesture();
        });
      };
      document.addEventListener("WeixinJSBridgeReady", tryWeChat, false);
      if (window.WeixinJSBridge && typeof window.WeixinJSBridge.invoke === "function") {
        window.WeixinJSBridge.invoke("getNetworkType", {}, tryWeChat);
      }
    })
    .catch(() => {});
})();
