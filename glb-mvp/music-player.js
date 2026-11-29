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
  const progress = get("musicProgress");
  const volume = get("musicVolume");
  const mute = get("musicMute");
  const status = get("musicStatus");
  const volumeValue = get("musicVolumeValue");
  if (![player, audio, title, artist, toggle, next, progress, volume, mute, status].every(Boolean)) return;

  let saved = {};
  try {
    const parsed = JSON.parse(localStorage.getItem(storageKey) || "{}");
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) saved = parsed;
  } catch { /* Storage may be unavailable or contain an older, invalid value. */ }

  const prefs = {
    index: Number.isInteger(saved.index) && saved.index >= 0 && saved.index < tracks.length ? saved.index : 0,
    volume: typeof saved.volume === "number" && Number.isFinite(saved.volume)
      ? Math.max(0, Math.min(1, saved.volume)) : 0.2,
    muted: saved.muted === true,
    paused: saved.paused === true,
  };
  let operation = 0;
  let wantsPlayback = false;
  let lastAudibleVolume = prefs.volume > 0 ? prefs.volume : 0.2;

  function persist() {
    try { localStorage.setItem(storageKey, JSON.stringify(prefs)); } catch { /* Playback still works without storage. */ }
  }

  function say(message = "") {
    if (status.textContent !== message) status.textContent = message;
  }

  function clock(seconds) {
    const value = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
    return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, "0")}`;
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

  function syncProgress() {
    const duration = audio.duration;
    const finiteDuration = Number.isFinite(duration) && duration > 0;
    const current = Number.isFinite(audio.currentTime) ? Math.max(0, audio.currentTime) : 0;
    const percentage = finiteDuration ? Math.max(0, Math.min(100, current / duration * 100)) : 0;
    progress.disabled = !finiteDuration;
    progress.value = String(percentage);
    progress.style.setProperty("--progress", `${percentage}%`);
    player.style.setProperty("--music-progress", `${percentage}%`);
    progress.setAttribute("aria-valuetext", finiteDuration ? `${clock(current)} из ${clock(duration)}` : "Загрузка длительности");
  }

  function syncVolume() {
    const silent = audio.muted || audio.volume === 0;
    player.classList.toggle("is-muted", silent);
    mute.setAttribute("aria-label", silent ? "Включить звук" : "Выключить звук");
    mute.setAttribute("aria-pressed", String(silent));
    mute.title = silent ? "Включить звук" : "Выключить звук";
    mute.textContent = silent ? "Включить звук" : "Выключить звук";
    volume.value = String(audio.volume);
    volume.setAttribute("aria-valuetext", `${Math.round(audio.volume * 100)} процентов`);
    if (volumeValue) volumeValue.textContent = `${Math.round(audio.volume * 100)}%`;
  }

  function syncMetadata() {
    const track = tracks[prefs.index];
    title.textContent = track.title;
    title.title = track.title;
    artist.textContent = track.artist;
    artist.title = track.artist;
    next.title = `Следующий трек: ${tracks[(prefs.index + 1) % tracks.length].title}`;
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

  async function play(explicit = false) {
    const token = ++operation;
    wantsPlayback = true;
    if (explicit) {
      prefs.paused = false;
      persist();
    }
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
        say("Нажмите ▶, чтобы включить музыку");
      } else if (error?.name !== "AbortError") {
        say("Не удалось включить трек. Попробуйте ещё раз или переключите песню.");
      }
    }
  }

  function pause(explicit = false) {
    operation++;
    wantsPlayback = false;
    player.classList.remove("is-loading");
    audio.pause();
    if (explicit) {
      prefs.paused = true;
      persist();
    }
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
    syncProgress();
    persist();
    if (shouldPlay) void play();
  }

  function nextTrack() {
    const shouldPlay = wantsPlayback || (!audio.paused && !audio.ended);
    selectTrack(prefs.index + 1, shouldPlay);
  }

  toggle.addEventListener("click", () => {
    if (wantsPlayback || (!audio.paused && !audio.ended)) pause(true);
    else void play(true);
  });
  next.addEventListener("click", nextTrack);

  const volumePanel = player.querySelector("details.music-player__volume");
  document.addEventListener("pointerdown", (event) => {
    if (volumePanel?.open && !volumePanel.contains(event.target)) volumePanel.open = false;
  });

  volume.addEventListener("input", () => {
    const value = Number(volume.value);
    if (!Number.isFinite(value)) return;
    audio.volume = Math.max(0, Math.min(1, value));
    audio.muted = false;
    if (audio.volume > 0) lastAudibleVolume = audio.volume;
    prefs.volume = audio.volume;
    prefs.muted = false;
    persist();
    syncVolume();
  });
  mute.addEventListener("click", () => {
    if (audio.muted || audio.volume === 0) {
      if (audio.volume === 0) audio.volume = lastAudibleVolume;
      audio.muted = false;
    } else {
      audio.muted = true;
    }
    prefs.volume = audio.volume;
    prefs.muted = audio.muted;
    persist();
    syncVolume();
  });
  progress.addEventListener("input", () => {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
    const percentage = Number(progress.value);
    if (!Number.isFinite(percentage)) return;
    try {
      audio.currentTime = Math.max(0, Math.min(100, percentage)) / 100 * audio.duration;
      syncProgress();
    } catch { say("Перемотка пока недоступна. Подождите загрузки трека."); }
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
  for (const event of ["loadedmetadata", "durationchange", "timeupdate", "seeked", "emptied"]) {
    audio.addEventListener(event, syncProgress);
  }
  audio.addEventListener("ended", () => {
    if (audio.ended && wantsPlayback && !prefs.paused) selectTrack(prefs.index + 1, true);
    else syncPlayback();
  });
  audio.addEventListener("error", () => {
    if (!audio.error) return;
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
    if (event.persisted && !prefs.paused) void play();
  });

  audio.volume = prefs.volume;
  audio.muted = prefs.muted;
  selectTrack(prefs.index, false);
  syncVolume();
  player.hidden = false;
  if (!prefs.paused) void play();
})();
