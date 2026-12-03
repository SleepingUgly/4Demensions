// Background Music Controller using YouTube IFrame Player API
// Plays the user's custom theme song immediately upon entering Google X HQ
const VIDEO_ID = '39t_YLj16nA';
const PLAYLIST_ID = 'PLLKLpP__vgB6IEr4530SKsXujY6Pr6pmD';

let player = null;
let isPlaying = false;
let wantAutoplay = false;
let apiLoaded = false;

function updateButtonUI() {
  const btn = document.getElementById('btn-toggle-bgm');
  if (!btn) return;
  btn.textContent = isPlaying ? '🎵 音樂：播放中' : '🔇 音樂：已暫停';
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
        player.setVolume(65);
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
          e.target.setVolume(65);
          if (wantAutoplay) {
            e.target.unMute();
            e.target.playVideo();
          }
        },
        onStateChange: (e) => {
          // 1 = PLAYING, 0 = ENDED
          if (e.data === 1) {
            isPlaying = true;
            updateButtonUI();
          } else if (e.data === 2) {
            isPlaying = false;
            updateButtonUI();
          } else if (e.data === 0) {
            e.target.playVideo();
          }
        },
      },
    });
  };

  ensureYouTubeAPI(initPlayer);

  // Fallback for browsers that block unmuted autoplay when "Remember this device" auto-unlocks
  const resumeOnFirstInteraction = () => {
    if (player && wantAutoplay && !isPlaying) {
      try {
        player.unMute();
        player.setVolume(65);
        player.playVideo();
      } catch (_) {}
    }
  };
  window.addEventListener('pointerdown', resumeOnFirstInteraction, { once: true });
  window.addEventListener('keydown', resumeOnFirstInteraction, { once: true });

  const btn = document.getElementById('btn-toggle-bgm');
  if (btn && !btn.dataset.bound) {
    btn.dataset.bound = '1';
    btn.addEventListener('click', () => {
      if (!player) {
        startHQMusic();
        return;
      }
      if (isPlaying) {
        wantAutoplay = false;
        player.pauseVideo();
        isPlaying = false;
      } else {
        wantAutoplay = true;
        player.unMute();
        player.setVolume(65);
        player.playVideo();
        isPlaying = true;
      }
      updateButtonUI();
    });
  }
}
