import { startHQMusic } from './engine/bgm.js';

// High-Security Client-Side Gate using WebCrypto PBKDF2-SHA256 (200,000 iterations)
// Plaintext password is NEVER stored in the repository or bundle.
const SALT = '93e2320fbcc67c946e40edc7977e8bb3';
const EXPECTED_HASH = 'c214f7e9c8e5022cc263ab1c0221e30aeed9477b614f4a5b2e1f2f6f1f76c2ca';
const ITERATIONS = 200000;
const STORAGE_KEY = 'gx_moonshot_clearance_v1';

async function deriveHashHex(password) {
  const enc = new TextEncoder();
  const baseKey = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await window.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: enc.encode(SALT),
      iterations: ITERATIONS,
      hash: 'SHA-256',
    },
    baseKey,
    256
  );
  return Array.from(new Uint8Array(bits))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

// Constant-time string comparison
function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

const gateEl = document.getElementById('auth-gate');
const formEl = document.getElementById('auth-form');
const inputEl = document.getElementById('auth-password');
const toggleVisBtn = document.getElementById('auth-toggle-vis');
const rememberEl = document.getElementById('auth-remember');
const errorEl = document.getElementById('auth-error');
const submitBtn = document.getElementById('auth-submit');
const lockBtn = document.getElementById('btn-lock-hq');

let failedAttempts = 0;
let lockUntil = 0;
let appLoaded = false;

async function unlockAndBoot() {
  gateEl.classList.add('gate-unlocking');
  setTimeout(() => {
    gateEl.classList.add('hidden');
  }, 360);

  // Immediately start our custom theme song upon entering the HQ!
  startHQMusic();

  if (!appLoaded) {
    appLoaded = true;
    await import('./main.js');
  }
}

// Check if device already holds valid clearance hash
const saved = localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY);
if (saved && timingSafeEqual(saved, EXPECTED_HASH)) {
  unlockAndBoot();
} else {
  setTimeout(() => inputEl?.focus(), 80);
}

toggleVisBtn?.addEventListener('click', () => {
  const isPwd = inputEl.type === 'password';
  inputEl.type = isPwd ? 'text' : 'password';
  toggleVisBtn.textContent = isPwd ? '🙈' : '👁️';
});

lockBtn?.addEventListener('click', () => {
  localStorage.removeItem(STORAGE_KEY);
  sessionStorage.removeItem(STORAGE_KEY);
  window.location.reload();
});

formEl?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const now = Date.now();
  if (now < lockUntil) {
    const secs = Math.ceil((lockUntil - now) / 1000);
    errorEl.textContent = `🔒 嘗試次數過多，請於 ${secs} 秒後再試。`;
    errorEl.classList.remove('hidden');
    return;
  }

  const pwd = inputEl.value.trim();
  if (!pwd) {
    errorEl.textContent = '請輸入研究員通行密碼。';
    errorEl.classList.remove('hidden');
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = '驗證安全憑證中...';
  errorEl.classList.add('hidden');

  try {
    const hash = await deriveHashHex(pwd);
    if (timingSafeEqual(hash, EXPECTED_HASH)) {
      if (rememberEl.checked) {
        localStorage.setItem(STORAGE_KEY, hash);
      } else {
        sessionStorage.setItem(STORAGE_KEY, hash);
      }
      inputEl.value = '';
      await unlockAndBoot();
    } else {
      failedAttempts += 1;
      if (failedAttempts >= 5) {
        lockUntil = Date.now() + 30000;
        failedAttempts = 0;
        errorEl.textContent = '⚠️ 連續 5 次密碼錯誤，門禁已鎖定 30 秒。';
      } else {
        errorEl.textContent = `❌ 通行密碼錯誤（剩餘嘗試次數：${5 - failedAttempts}）`;
      }
      errorEl.classList.remove('hidden');
      inputEl.select();
    }
  } catch (err) {
    errorEl.textContent = '⚠️ 瀏覽器不支援 WebCrypto 安全驗證（請使用 HTTPS 或 localhost）。';
    errorEl.classList.remove('hidden');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = '🔓 驗證並進入總部';
  }
});
