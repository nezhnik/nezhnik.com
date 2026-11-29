(() => {
  "use strict";

  const tracks = [
    { src: "media/nfs-01.mp3", artist: "Styles of Beyond", title: "Nine Thou (Superstars Remix)" },
    { src: "media/nfs-02.mp3", artist: "T.I. Presents The P$C", title: "Do Ya Thang" },
    { src: "media/nfs-03.mp3", artist: "Rock", title: "I Am Rock" },
    { src: "media/nfs-04.mp3", artist: "Suni Clay", title: "In a Hood Near You" },
    { src: "media/nfs-05.mp3", artist: "The Perceptionists", title: "Let's Move" },
    { src: "media/nfs-07.mp3", artist: "Hush", title: "Fired Up" },
  ];
  const storageKey = "dreamcar-music-v1";
  const get = (id) => document.getElementById(id);
  const player = get("musicPlayer");
  const audio = get("musicAudio");
  const title = get("musicTitle");
  const artist = get("musicArtist");
  const toggle = get("musicToggle");
  const next = get("musicNext");
  const volume = get("musicVolume");
  const status = get("musicStatus");
  if (![player, audio, title, artist, toggle, next, volume, status].every(Boolean)) return;
  const volumePanel = player.querySelector("details.music-player__volume");
  const volumeSummary = volumePanel?.querySelector("summary");

  let saved = {};
  try {
    const parsed = JSON.parse(localStorage.getItem(storageKey) || "{}");
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) saved = parsed;
  } catch { /* Storage may be unavailable or contain an older, invalid value. */ }

  const prefs = {
    index: Number.isInteger(saved.index) && saved.index >= 0 && saved.index < tracks.length ? saved.index : -1,
    volume: saved.muted === true ? 0 : typeof saved.volume === "number" && Number.isFinite(saved.volume)
      ? Math.max(0, Math.min(1, saved.volume)) : 0.5,
  };
  let operation = 0;
  let wantsPlayback = false;
  let userPaused = false;
  let queue = [];

  function upcomingTrack() {
    if (!queue.length) {
      queue = tracks.map((_, index) => index);
      for (let i = queue.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [queue[i], queue[j]] = [queue[j], queue[i]];
      }
      // Each round includes every song once; its first song differs from the last.
      if (queue.length > 1 && queue[0] === prefs.index) {
        const j = 1 + Math.floor(Math.random() * (queue.length - 1));
        [queue[0], queue[j]] = [queue[j], queue[0]];
      }
    }
    return queue[0];
  }

  function takeNextTrack() {
    upcomingTrack();
    return queue.shift();
  }

  function persist() {
    try { localStorage.setItem(storageKey, JSON.stringify(prefs)); } catch { /* Playback still works without storage. */ }
  }

  function say(message = "") {
    if (status.textContent !== message) status.textContent = message;
  }

  function syncPlayback() {
    const playing = !audio.paused && !audio.ended && !audio.error;
    player.classList.toggle("is-playing", playing);
    toggle.setAttribute("aria-label", playing ? "Приостановить музыку" : "Включить музыку");
    toggle.setAttribute("aria-pressed", String(playing));
    toggle.title = playing ? "Пауза" : "Воспроизвести";
    if ("mediaSession" in navigator) {
      try { navigator.mediaSession.playbackState = playing ? "playing" : "paused"; } catch { /* Optional browser integration. */ }
    }
  }

  function syncVolume() {
    const value = audio.muted ? 0 : audio.volume;
    const percentage = Math.round(value * 100);
    player.classList.toggle("is-muted", value === 0);
    volume.value = String(value);
    volume.style.setProperty("--volume-percent", `${percentage}%`);
    volume.setAttribute("aria-valuetext", `${percentage} процентов`);
    volumeSummary?.setAttribute("aria-label", `Громкость: ${percentage}%`);
  }

  function syncMetadata() {
    const track = tracks[prefs.index];
    title.textContent = track.title;
    title.title = track.title;
    artist.textContent = track.artist;
    artist.title = track.artist;
    next.title = `Следующий трек: ${tracks[upcomingTrack()].title}`;
    if ("mediaSession" in navigator && typeof MediaMetadata !== "undefined") {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: track.title,
          artist: track.artist,
          album: "Need for Speed: Most Wanted",
          artwork: [{ src: new URL("media/nfs-playlist.png", document.baseURI).href, sizes: "240x240", type: "image/png" }],
        });
      } catch { /* Unsupported metadata must not prevent normal playback. */ }
    }
  }

  function stopWaitingForClick() {
    document.removeEventListener("click", playAfterBlockedAutoplay);
  }

  function playAfterBlockedAutoplay(event) {
    if (!event.isTrusted || userPaused || wantsPlayback || !audio.paused || audio.error) return;
    // Bubble after the page/player action, so Next starts the newly selected song.
    // play() runs immediately in this real click and removes the retry listener.
    void play();
  }

  async function play(explicit = false) {
    stopWaitingForClick();
    const token = ++operation;
    wantsPlayback = true;
    if (explicit) userPaused = false;
    say();
    player.classList.add("is-loading");
    try {
      if (audio.error) audio.load();
      // Call synchronously in the click handler to retain the browser's user gesture.
      await audio.play();
      if (token !== operation) return;
      player.classList.remove("is-loading");
      syncPlayback();
    } catch (error) {
      if (token !== operation) return;
      wantsPlayback = false;
      player.classList.remove("is-loading");
      syncPlayback();
      if (error?.name === "NotAllowedError") {
        if (!userPaused) document.addEventListener("click", playAfterBlockedAutoplay);
        say("Нажмите в любом месте страницы или ▶, чтобы включить музыку");
      } else if (error?.name !== "AbortError") {
        say("Не удалось включить трек. Попробуйте ещё раз или переключите песню.");
      }
    }
  }

  function pause(explicit = false) {
    stopWaitingForClick();
    operation++;
    wantsPlayback = false;
    player.classList.remove("is-loading");
    audio.pause();
    if (explicit) userPaused = true;
    say();
    syncPlayback();
  }

  function selectTrack(index, shouldPlay) {
    operation++;
    wantsPlayback = shouldPlay;
    player.classList.remove("is-loading");
    audio.pause();
    prefs.index = (index + tracks.length) % tracks.length;
    audio.src = tracks[prefs.index].src;
    audio.load();
    say();
    syncMetadata();
    syncPlayback();
    persist();
    if (shouldPlay) void play();
  }

  function nextTrack() {
    const shouldPlay = wantsPlayback || (!audio.paused && !audio.ended);
    selectTrack(takeNextTrack(), shouldPlay);
  }

  toggle.addEventListener("click", () => {
    if (wantsPlayback || (!audio.paused && !audio.ended)) pause(true);
    else void play(true);
  });
  next.addEventListener("click", nextTrack);

  document.addEventListener("pointerdown", (event) => {
    if (volumePanel?.open && !volumePanel.contains(event.target)) volumePanel.open = false;
  });

  volume.addEventListener("input", () => {
    const value = Number(volume.value);
    if (!Number.isFinite(value)) return;
    audio.volume = Math.max(0, Math.min(1, value));
    audio.muted = false;
    prefs.volume = audio.volume;
    persist();
    syncVolume();
  });

  // The car editor also uses arrow keys: sliders must keep their native keyboard controls.
  player.addEventListener("keydown", (event) => {
    if (event.target?.type === "range" && event.key.startsWith("Arrow")) event.stopPropagation();
    if (event.key === "Escape") {
      const volumePanel = player.querySelector("details.music-player__volume[open]");
      if (volumePanel) {
        volumePanel.open = false;
        volumePanel.querySelector("summary")?.focus();
        event.preventDefault();
        event.stopPropagation();
      }
    }
  });

  audio.addEventListener("play", syncPlayback);
  audio.addEventListener("playing", () => {
    if (!audio.paused && wantsPlayback) {
      player.classList.remove("is-loading");
      say();
    }
    syncPlayback();
  });
  audio.addEventListener("pause", () => {
    if (audio.paused) {
      // Ignore queued pauses after a new play(), and preserve ended-track advance.
      if (!audio.ended) wantsPlayback = false;
      player.classList.remove("is-loading");
    }
    syncPlayback();
  });
  audio.addEventListener("waiting", () => {
    if (wantsPlayback && !audio.paused) player.classList.add("is-loading");
  });
  audio.addEventListener("volumechange", syncVolume);
  audio.addEventListener("ended", () => {
    if (audio.ended && wantsPlayback && !userPaused) selectTrack(takeNextTrack(), true);
    else syncPlayback();
  });
  audio.addEventListener("error", () => {
    if (!audio.error) return;
    stopWaitingForClick();
    operation++;
    wantsPlayback = false;
    player.classList.remove("is-loading");
    syncPlayback();
    say("Не удалось загрузить трек. Попробуйте следующий.");
  });

  if ("mediaSession" in navigator) {
    for (const [action, handler] of Object.entries({
      play: () => { void play(true); },
      pause: () => pause(true),
      nexttrack: nextTrack,
    })) {
      try { navigator.mediaSession.setActionHandler(action, handler); } catch { /* Some browsers support only a subset. */ }
    }
  }

  window.addEventListener("pagehide", () => pause());
  window.addEventListener("pageshow", (event) => {
    if (event.persisted && !userPaused) void play();
  });

  audio.volume = prefs.volume;
  audio.muted = false;
  selectTrack(takeNextTrack(), false);
  syncVolume();
  player.hidden = false;
  void play();
})();
