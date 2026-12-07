/**
 * MP3 дэвсгэр хөгжим тоглуулагч (music.js)
 * assets/music.mp3 файлыг шууд тоглуулна (утас болон компьютер дээр хурдан, найдвартай).
 * Хуудас нээгдмэгц тоглуулахыг оролдоно; хөтөч блокловол анхны хүрэлт/даралтаар шууд эхэлнэ.
 */
(function () {
  const cfg = window.INVITE_CONFIG || {};
  const AUDIO_SRC = cfg.MUSIC_FILE || "assets/music.mp3";
  const START_SEC = Number(cfg.MUSIC_START_SECONDS ?? 0);
  const TARGET_VOL = Math.min(1, Math.max(0.05, Number(cfg.MUSIC_VOLUME ?? 0.85)));

  const audio = document.getElementById("bgAudio");
  const toggleBtn = document.getElementById("musicToggleBtn");
  const labelEl = document.getElementById("musicLabel");
  const cardPlayBtn = document.getElementById("cardPlayBtn");
  const waveformViz = document.getElementById("waveformViz");
  const playerStatus = document.getElementById("playerStatus");

  if (!audio) return;

  audio.src = AUDIO_SRC;
  audio.volume = TARGET_VOL;

  let isPlaying = false;
  let userPaused = false;
  let hasSeekedInitial = false;
  let fadeTimer = null;

  function updateUI(playing, statusText) {
    isPlaying = playing;

    if (toggleBtn && labelEl) {
      toggleBtn.classList.toggle("playing", playing);
      labelEl.textContent = playing ? "Тоглож байна" : "Ая тоглуулах";
    }

    if (cardPlayBtn) {
      cardPlayBtn.classList.toggle("playing", playing);
      cardPlayBtn.setAttribute(
        "aria-label",
        playing ? "Хөгжмийг түр зогсоох" : "Хөгжим тоглуулах"
      );
    }

    if (waveformViz) {
      waveformViz.classList.toggle("playing", playing);
    }

    if (playerStatus) {
      playerStatus.textContent =
        statusText ||
        (playing ? "Баярын ая тоглож байна..." : "Түр зогсоосон — тоглуулах бол дарна уу");
    }
  }

  function applyStartTime() {
    if (START_SEC <= 0) return;
    try {
      if (isFinite(audio.duration) && audio.duration > START_SEC + 1) {
        if (audio.currentTime < START_SEC) {
          audio.currentTime = START_SEC;
        }
        hasSeekedInitial = true;
      } else if (audio.readyState >= 1 && !hasSeekedInitial) {
        audio.currentTime = START_SEC;
        hasSeekedInitial = true;
      }
    } catch (_) {}
  }

  function fadeInVolume() {
    if (fadeTimer) clearInterval(fadeTimer);
    audio.volume = 0.05;
    fadeTimer = setInterval(function () {
      if (audio.paused) {
        clearInterval(fadeTimer);
        return;
      }
      const next = Math.min(TARGET_VOL, audio.volume + 0.08);
      audio.volume = next;
      if (next >= TARGET_VOL) {
        clearInterval(fadeTimer);
      }
    }, 60);
  }

  function playAudio() {
    userPaused = false;
    if (!hasSeekedInitial && START_SEC > 0) {
      applyStartTime();
    }

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(function () {
          if (!hasSeekedInitial && START_SEC > 0) {
            applyStartTime();
          }
          fadeInVolume();
          updateUI(true, "Баярын ая тоглож байна...");
        })
        .catch(function () {
          // Хөтөч автоматаар тоглуулахыг хязгаарласан үед анхны даралтаар эхэлнэ
          updateUI(false, "Тоглуулах бол дэлгэц эсвэл товч дээр дарна уу");
        });
    }
  }

  function pauseAudio() {
    userPaused = true;
    if (fadeTimer) clearInterval(fadeTimer);
    audio.pause();
    updateUI(false, "Түр зогсоосон — үргэлжлүүлэх бол дарна уу");
  }

  function toggleAudio() {
    if (isPlaying || !audio.paused) {
      pauseAudio();
    } else {
      playAudio();
    }
  }

  // Дууны мэдээлэл ачаалагдмагц эхлэх секундийг тохируулна
  audio.addEventListener("loadedmetadata", function () {
    if (!hasSeekedInitial && START_SEC > 0) {
      applyStartTime();
    }
  });

  // Дуусмагц дахин эхлэх секундээс давтана
  audio.addEventListener("ended", function () {
    audio.currentTime = START_SEC > 0 && audio.duration > START_SEC + 1 ? START_SEC : 0;
    audio.play().catch(function () {});
  });

  audio.addEventListener("play", function () {
    updateUI(true, "Баярын ая тоглож байна...");
  });

  audio.addEventListener("pause", function () {
    if (!audio.ended) {
      updateUI(false, "Түр зогсоосон — үргэлжлүүлэх бол дарна уу");
    }
  });

  audio.addEventListener("error", function () {
    updateUI(false, "Дууны файл олдсонгүй (assets/music.mp3)");
  });

  // 1) Хуудас ачаалагдмагц шууд тоглуулахыг оролдоно
  window.addEventListener("DOMContentLoaded", function () {
    playAudio();
  });

  // 2) Хөтөч блоклосон бол хэрэглэгчийн хамгийн анхны хүрэлт/даралтаар шууд асаана
  function unlockOnFirstGesture(e) {
    if (userPaused) return;
    // Хэрэв хэрэглэгч яг хөгжим зогсоох товч дарсан бол давхар асаахгүй
    if (
      (toggleBtn && toggleBtn.contains(e.target)) ||
      (cardPlayBtn && cardPlayBtn.contains(e.target))
    ) {
      return;
    }
    if (audio.paused) {
      playAudio();
    }
    if (!audio.paused) {
      window.removeEventListener("pointerdown", unlockOnFirstGesture);
      window.removeEventListener("touchstart", unlockOnFirstGesture);
      window.removeEventListener("keydown", unlockOnFirstGesture);
    }
  }

  window.addEventListener("pointerdown", unlockOnFirstGesture, { passive: true });
  window.addEventListener("touchstart", unlockOnFirstGesture, { passive: true });
  window.addEventListener("keydown", unlockOnFirstGesture, { passive: true });

  if (toggleBtn) toggleBtn.addEventListener("click", toggleAudio);
  if (cardPlayBtn) cardPlayBtn.addEventListener("click", toggleAudio);

  window.InviteMusic = {
    play: playAudio,
    pause: pauseAudio,
    toggle: toggleAudio,
    isPlaying: function () { return isPlaying; }
  };
})();
