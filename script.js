const urlInput = document.getElementById('youtubeUrl');
const playBtn = document.getElementById('playBtn');
const pasteBtn = document.getElementById('pasteBtn');
const clearBtn = document.getElementById('clearBtn');
const errorMsg = document.getElementById('errorMsg');
const playerSection = document.getElementById('playerSection');
const playerWrapper = document.getElementById('playerWrapper');
const ytPlayer = document.getElementById('ytPlayer');
const theaterBtn = document.getElementById('theaterBtn');
const nativeFsBtn = document.getElementById('nativeFsBtn');
const historySection = document.getElementById('historySection');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');

const HISTORY_KEY = 'cleantube_recent_videos';

// Extract YouTube Video ID from any URL format
function extractVideoId(url) {
  if (!url) return null;
  const trimmed = url.trim();

  // Direct 11-char ID support
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/|youtube\.com\/shorts\/|youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/,
    /[?&]v=([a-zA-Z0-9_-]{11})/
  ];

  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }
  return null;
}

function loadVideo(videoId, saveToHistory = true) {
  errorMsg.hidden = true;
  // youtube-nocookie reduces tracking & clutter; modestbranding & rel=0 keep player clean
  const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&playsinline=1&fs=1`;
  ytPlayer.src = embedUrl;
  playerSection.hidden = false;

  if (saveToHistory) {
    addToHistory(videoId);
  }
}

function handlePlay() {
  const videoId = extractVideoId(urlInput.value);
  if (!videoId) {
    errorMsg.hidden = false;
    return;
  }
  loadVideo(videoId, true);
}

// Viewport Fullscreen (Fills 100% of the browser window even if the window itself isn't maximized)
function toggleViewportFullscreen() {
  const isFull = playerWrapper.classList.toggle('viewport-fullscreen');
  theaterBtn.textContent = isFull ? '↙ تصغير المشغل' : '⛶ ملء مساحة المتصفح';
}

// Native Fullscreen (Fills the entire monitor screen)
async function toggleNativeFullscreen() {
  try {
    if (!document.fullscreenElement) {
      await playerWrapper.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch (err) {
    // Fallback to viewport fullscreen if native fullscreen is blocked
    toggleViewportFullscreen();
  }
}

document.addEventListener('fullscreenchange', () => {
  const isNativeFull = Boolean(document.fullscreenElement);
  nativeFsBtn.textContent = isNativeFull ? '↙ خروج من ملء الشاشة' : '🖥 ملء الشاشة الكامل';
});

// Press Escape to exit viewport fullscreen mode
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && playerWrapper.classList.contains('viewport-fullscreen')) {
    toggleViewportFullscreen();
  }
});

// History Management
function getHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
  } catch {
    return [];
  }
}

function addToHistory(videoId) {
  let history = getHistory().filter(id => id !== videoId);
  history.unshift(videoId);
  history = history.slice(0, 8);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  renderHistory();
}

function renderHistory() {
  const history = getHistory();
  if (history.length === 0) {
    historySection.hidden = true;
    return;
  }

  historySection.hidden = false;
  historyList.innerHTML = '';

  history.forEach(id => {
    const card = document.createElement('div');
    card.className = 'history-item';
    card.innerHTML = `
      <img src="https://i.ytimg.com/vi/${id}/mqdefault.jpg" alt="Thumbnail" loading="lazy" />
      <span>ID: ${id}</span>
    `;
    card.addEventListener('click', () => {
      urlInput.value = `https://www.youtube.com/watch?v=${id}`;
      loadVideo(id, true);
    });
    historyList.appendChild(card);
  });
}

// Event Listeners
playBtn.addEventListener('click', handlePlay);

urlInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') handlePlay();
});

// Auto-play on paste
urlInput.addEventListener('paste', () => {
  setTimeout(handlePlay, 50);
});

pasteBtn.addEventListener('click', async () => {
  try {
    const text = await navigator.clipboard.readText();
    urlInput.value = text;
    handlePlay();
  } catch {
    urlInput.focus();
  }
});

clearBtn.addEventListener('click', () => {
  urlInput.value = '';
  errorMsg.hidden = true;
  urlInput.focus();
});

theaterBtn.addEventListener('click', toggleViewportFullscreen);
nativeFsBtn.addEventListener('click', toggleNativeFullscreen);

clearHistoryBtn.addEventListener('click', () => {
  localStorage.removeItem(HISTORY_KEY);
  renderHistory();
});

// Initialize recent videos on page load
renderHistory();
