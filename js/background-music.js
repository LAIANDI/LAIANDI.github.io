(() => {
  const PLAYLIST_URL = "/music/playlist.json";
  const STORAGE_KEY = "lad-blog-music-enabled";
  const audio = new Audio();
  audio.preload = "metadata";
  audio.volume = 0.45;

  let tracks = [];
  let current = 0;
  let button = null;
  let hasSource = false;
  let resumeHandler = null;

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

  const updateButton = () => {
    if (!button) return;
    const playing = !audio.paused && !audio.ended;
    button.classList.toggle("playing", playing);
    button.innerHTML = `<i class="fas fa-${playing ? "pause" : "music"}"></i>`;
    button.setAttribute("aria-label", playing ? "暂停背景音乐" : "播放背景音乐");
    button.setAttribute("aria-pressed", String(playing));
  };

  const stopResumeHandler = () => {
    if (!resumeHandler) return;
    window.removeEventListener("pointerdown", resumeHandler);
    window.removeEventListener("keydown", resumeHandler);
    resumeHandler = null;
  };

  const attachTrack = () => {
    if (!tracks.length) return;
    const track = tracks[current];
    audio.src = track.src;
    hasSource = true;
    if (button) {
      button.title = [track.title, track.artist].filter(Boolean).join(" - ");
    }
  };

  const tryPlay = (rememberState = true) => {
    if (!hasSource) attachTrack();
    return audio
      .play()
      .then(() => {
        stopResumeHandler();
        if (rememberState) remember("1");
        updateButton();
        return true;
      })
      .catch(() => false);
  };

  const playTrack = () => {
    attachTrack();
    tryPlay();
  };

  const resumeAfterGesture = () => {
    if (resumeHandler) return;
    resumeHandler = event => {
      if (
        event.target instanceof Element &&
        event.target.closest("#bg-music-toggle")
      ) {
        return;
      }
      stopResumeHandler();
      tryPlay(true);
    };
    window.addEventListener("pointerdown", resumeHandler);
    window.addEventListener("keydown", resumeHandler);
  };

  const toggle = () => {
    if (!tracks.length) return;
    if (audio.paused) {
      if (hasSource) tryPlay();
      else playTrack();
    } else {
      audio.pause();
      remember("0");
    }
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
      button.innerHTML = '<i class="fas fa-music"></i>';
      button.title = [tracks[0].title, tracks[0].artist].filter(Boolean).join(" - ");
      button.setAttribute("aria-label", "播放背景音乐");
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", toggle);
      document.body.appendChild(button);

      audio.addEventListener("play", updateButton);
      audio.addEventListener("pause", updateButton);
      audio.addEventListener("ended", () => {
        if (tracks.length <= 1) return;
        current = (current + 1) % tracks.length;
        playTrack();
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

      if (recall() === "1") {
        attachTrack();
        tryPlay(false).then(played => {
          if (!played) resumeAfterGesture();
        });
      }
    })
    .catch(() => {});
})();
