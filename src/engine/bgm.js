// Background Music Controller using YouTube IFrame Player API
// Supports prominent Pause/Play button, Volume slider, and 'M' keyboard shortcut
const VIDEO_ID = '39t_YLj16nA';
const PLAYLIST_ID = 'PLLKLpP__vgB6IEr4530SKsXujY6Pr6pmD';

let player = null;
let isPlaying = false;
let wantAutoplay = false;
let apiLoaded = false;
let currentVol = 65;

function updateButtonUI() {
  const topBtn = document.getElementById('btn-toggle-bgm');
  const pillBtn = document.getElementById('btn-music-pause');
  if (topBtn) {
    topBtn.textContent = isPlaying ? '🎵 音樂：播放中' : '🔇 音樂：已暫停';
  }
  if (pillBtn) {
    pillBtn.textContent = isPlaying ? '⏸️ 暫停音樂' : '▶️ 播放音樂';
  }
}

function toggleMusic() {
  if (!player) {
    startHQMusic();
    return;
  }
  if (isPlaying || wantAutoplay) {
    wantAutoplay = false;
    isPlaying = false;
    try {
      player.pauseVideo();
      player.mute();
    } catch (_) {}
  } else {
    wantAutoplay = true;
    isPlaying = true;
    try {
      player.unMute();
      player.setVolume(currentVol);
      player.playVideo();
    } catch (_) {}
  }
  updateButtonUI();
}

function ensureYouTubeAPI(onReady) {
  if (window.YT && window.YT.Player) {
    onReady();
    return;
  }
  const prev = window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady = () => {
    if (prev) prev();
    onReady();
  };
  if (!apiLoaded) {
    apiLoaded = true;
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
  }
}

export function startHQMusic() {
  wantAutoplay = true;

  const initPlayer = () => {
    if (player) {
      try {
        player.unMute();
        player.setVolume(currentVol);
        player.playVideo();
        isPlaying = true;
        updateButtonUI();
      } catch (_) {}
      return;
    }

    const host = document.getElementById('yt-bgm-host');
    if (!host) return;

    player = new window.YT.Player('yt-bgm-host', {
      width: '2',
      height: '2',
      videoId: VIDEO_ID,
      playerVars: {
        autoplay: 1,
        controls: 0,
        loop: 1,
        listType: 'playlist',
        list: PLAYLIST_ID,
        playlist: VIDEO_ID,
        playsinline: 1,
        origin: window.location.origin,
      },
      events: {
        onReady: (e) => {
          e.target.setVolume(currentVol);
          if (wantAutoplay) {
            e.target.unMute();
            e.target.playVideo();
          } else {
            e.target.pauseVideo();
          }
        },
        onStateChange: (e) => {
          if (e.data === 1) {
            isPlaying = true;
            updateButtonUI();
          } else if (e.data === 2) {
            isPlaying = false;
            updateButtonUI();
          } else if (e.data === 0 && wantAutoplay) {
            e.target.playVideo();
          }
        },
      },
    });
  };

  ensureYouTubeAPI(initPlayer);

  // Fallback for browsers that block unmuted autoplay before first interaction
  const resumeOnFirstInteraction = () => {
    if (player && wantAutoplay && !isPlaying) {
      try {
        player.unMute();
        player.setVolume(currentVol);
        player.playVideo();
      } catch (_) {}
    }
  };
  window.addEventListener('pointerdown', resumeOnFirstInteraction, { once: true });
  window.addEventListener('keydown', resumeOnFirstInteraction, { once: true });

  // Bind top header button, bottom-right prominent pill button, volume slider, and 'M' key
  const topBtn = document.getElementById('btn-toggle-bgm');
  if (topBtn && !topBtn.dataset.bound) {
    topBtn.dataset.bound = '1';
    topBtn.addEventListener('click', toggleMusic);
  }
  const pillBtn = document.getElementById('btn-music-pause');
  if (pillBtn && !pillBtn.dataset.bound) {
    pillBtn.dataset.bound = '1';
    pillBtn.addEventListener('click', toggleMusic);
  }
  const volSlider = document.getElementById('music-volume');
  if (volSlider && !volSlider.dataset.bound) {
    volSlider.dataset.bound = '1';
    volSlider.addEventListener('input', () => {
      currentVol = Number(volSlider.value);
      if (player) {
        try {
          player.setVolume(currentVol);
          if (currentVol === 0) player.mute();
          else if (isPlaying) player.unMute();
        } catch (_) {}
      }
    });
  }
  if (!window.__gxBgmKeyBound) {
    window.__gxBgmKeyBound = true;
    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyM' && document.activeElement?.tagName !== 'INPUT') {
        toggleMusic();
      }
    });
  }
}
