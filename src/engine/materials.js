import * as THREE from 'three';

function makeHerringboneOak(repeat = 14) {
  const s = 1024;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const ctx = c.getContext('2d');

  const b = document.createElement('canvas');
  b.width = b.height = s;
  const bctx = b.getContext('2d');

  ctx.fillStyle = '#c5955e';
  ctx.fillRect(0, 0, s, s);
  bctx.fillStyle = '#888888';
  bctx.fillRect(0, 0, s, s);

  const cols = 8;
  const rows = 16;
  const cw = s / cols;
  const rh = s / rows;
  const tones = ['#d2a46e', '#c49259', '#dbb27d', '#ba864e', '#cd9e67'];

  for (let col = 0; col < cols; col++) {
    const dir = col % 2 === 0 ? 1 : -1;
    for (let row = -1; row <= rows; row++) {
      const x0 = col * cw;
      const y0 = row * rh;
      const shift = dir * cw * 0.46;

      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0 + cw, y0 + shift);
      ctx.lineTo(x0 + cw, y0 + shift + rh);
      ctx.lineTo(x0, y0 + rh);
      ctx.closePath();
      ctx.fillStyle = tones[(col * 5 + row * 3 + 99) % tones.length];
      ctx.fill();

      ctx.strokeStyle = 'rgba(82, 50, 22, 0.25)';
      ctx.lineWidth = 2;
      ctx.stroke();

      bctx.beginPath();
      bctx.moveTo(x0, y0);
      bctx.lineTo(x0 + cw, y0 + shift);
      bctx.lineTo(x0 + cw, y0 + shift + rh);
      bctx.lineTo(x0, y0 + rh);
      bctx.closePath();
      bctx.strokeStyle = '#1d1d1d';
      bctx.lineWidth = 3;
      bctx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeat, repeat);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 16;

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(repeat, repeat);
  bumpMap.anisotropy = 16;

  return { map, bumpMap };
}

function makeWoodSlats(rx = 5, ry = 1) {
  const s = 512;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const ctx = c.getContext('2d');

  const b = document.createElement('canvas');
  b.width = b.height = s;
  const bctx = b.getContext('2d');

  ctx.fillStyle = '#201a14';
  ctx.fillRect(0, 0, s, s);
  bctx.fillStyle = '#121212';
  bctx.fillRect(0, 0, s, s);

  const count = 16;
  const pitch = s / count;
  const w = pitch * 0.7;

  for (let i = 0; i < count; i++) {
    const x = i * pitch + (pitch - w) / 2;
    ctx.fillStyle = i % 3 === 0 ? '#dab88c' : i % 3 === 1 ? '#cfa979' : '#e0c299';
    ctx.fillRect(x, 0, w, s);
    ctx.fillStyle = 'rgba(255,248,235,0.28)';
    ctx.fillRect(x, 0, 2, s);
    ctx.fillStyle = 'rgba(95,62,32,0.16)';
    for (let g = 0; g < 6; g++) ctx.fillRect(x + Math.random() * w, 0, 1.2, s);

    bctx.fillStyle = '#ebebeb';
    bctx.fillRect(x, 0, w, s);
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(rx, ry);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 16;

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(rx, ry);
  return { map, bumpMap };
}

function makeTerrazzo(repeat = 26) {
  const s = 1024;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const ctx = c.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, s, s);
  g.addColorStop(0, '#dde1e6');
  g.addColorStop(0.5, '#d3d8de');
  g.addColorStop(1, '#e1e4e8');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);

  for (let i = 0; i < 6500; i++) {
    const r = 0.6 + Math.random() * 2.2;
    ctx.fillStyle =
      i % 4 === 0
        ? 'rgba(255,255,255,0.36)'
        : i % 4 === 1
        ? 'rgba(125,134,144,0.18)'
        : i % 4 === 2
        ? 'rgba(84,92,102,0.14)'
        : 'rgba(198,188,174,0.16)';
    ctx.beginPath();
    ctx.arc(Math.random() * s, Math.random() * s, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(105, 114, 124, 0.25)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(0, 0, s, s);
  ctx.beginPath();
  ctx.moveTo(512, 0); ctx.lineTo(512, 1024);
  ctx.moveTo(0, 512); ctx.lineTo(1024, 512);
  ctx.stroke();

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeat, repeat);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 16;
  return map;
}

function makeDarkTechFloor(repeat = 14) {
  const s = 512;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#121822';
  ctx.fillRect(0, 0, s, s);
  ctx.strokeStyle = 'rgba(100, 195, 255, 0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, s - 2, s - 2);
  ctx.beginPath();
  ctx.moveTo(256, 0); ctx.lineTo(256, 512);
  ctx.moveTo(0, 256); ctx.lineTo(512, 256);
  ctx.stroke();
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeat, repeat);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 16;
  return map;
}

function makeMarsRegolith() {
  const s = 512;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, s, s);
  g.addColorStop(0, '#89391f');
  g.addColorStop(0.5, '#a64a2b');
  g.addColorStop(1, '#712b17');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 4200; i++) {
    ctx.fillStyle = i % 3 === 0 ? 'rgba(46,14,6,0.34)' : 'rgba(222,124,78,0.22)';
    ctx.beginPath();
    ctx.arc(Math.random() * s, Math.random() * s, 0.9 + Math.random() * 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(6, 6);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

export function createGoogleGTexture() {
  const s = 512;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const ctx = c.getContext('2d');
  const cx = 256, cy = 256, r = 176, lw = 68;
  ctx.lineWidth = lw;
  ctx.lineCap = 'butt';

  ctx.strokeStyle = '#EA4335';
  ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI * 0.85, -Math.PI * 0.2); ctx.stroke();
  ctx.strokeStyle = '#FBBC05';
  ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI * 0.65, Math.PI * 1.16); ctx.stroke();
  ctx.strokeStyle = '#34A853';
  ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI * 0.12, Math.PI * 0.66); ctx.stroke();
  ctx.strokeStyle = '#4285F4';
  ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI * 0.04, Math.PI * 0.16); ctx.stroke();
  ctx.fillStyle = '#4285F4';
  ctx.fillRect(cx, cy - lw / 2, r + lw / 2 - 4, lw);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  return tex;
}

export function createGoogleXSignTexture({
  width = 1400,
  height = 360,
  bg = '#111722',
  borderColor = '#d4c098',
  subtitle = '雙予宙登月研究總部 · MOONSHOT RESEARCH CAMPUS',
  lightBg = false,
}) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d');

  ctx.fillStyle = lightBg ? '#f4f2ee' : bg;
  ctx.fillRect(0, 0, width, height);

  if (borderColor) {
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, width - 20, height - 20);
  }

  const letters = [
    { ch: 'G', col: '#4285F4' },
    { ch: 'o', col: '#EA4335' },
    { ch: 'o', col: '#FBBC05' },
    { ch: 'g', col: '#4285F4' },
    { ch: 'l', col: '#34A853' },
    { ch: 'e', col: '#EA4335' },
    { ch: ' ', col: '#ffffff' },
    { ch: 'X', col: lightBg ? '#222834' : '#e8d4a6' },
  ];

  ctx.font = '800 128px "Segoe UI", Arial, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  const totalW = letters.reduce((acc, l) => acc + ctx.measureText(l.ch).width, 0);
  let x = (width - totalW) / 2;
  const y = subtitle ? height * 0.4 : height * 0.5;

  letters.forEach((l) => {
    ctx.fillStyle = l.col;
    ctx.fillText(l.ch, x, y);
    x += ctx.measureText(l.ch).width;
  });

  if (subtitle) {
    ctx.textAlign = 'center';
    ctx.fillStyle = lightBg ? '#3c4c5c' : '#6ef0c8';
    ctx.font = '600 34px "Segoe UI", "Microsoft JhengHei", sans-serif';
    ctx.fillText(subtitle, width / 2, height * 0.78);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  return tex;
}

export function createArchSignTexture({
  title,
  subtitle = '',
  bg = '#111722',
  accent = '#6ef0c8',
  width = 1024,
  height = 240,
}) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, width - 20, height - 20);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f5f2ec';
  ctx.font = '700 54px "Segoe UI", "Microsoft JhengHei", sans-serif';
  ctx.fillText(title, width / 2, subtitle ? height * 0.39 : height * 0.5);
  if (subtitle) {
    ctx.fillStyle = accent;
    ctx.font = '500 28px "Segoe UI", "Microsoft JhengHei", sans-serif';
    ctx.fillText(subtitle, width / 2, height * 0.74);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  return tex;
}

export function createDataWallTexture(title, lines, accent = '#6ec8ff') {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0a101b';
  ctx.fillRect(0, 0, 1024, 512);
  ctx.strokeStyle = 'rgba(110, 200, 255, 0.08)';
  for (let x = 0; x < 1024; x += 32) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke();
  }
  for (let y = 0; y < 512; y += 32) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1024, y); ctx.stroke();
  }
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 12, 1000, 488);
  ctx.fillStyle = accent;
  ctx.font = '700 36px "Segoe UI", "Microsoft JhengHei", sans-serif';
  ctx.fillText(title, 44, 72);
  ctx.fillStyle = '#eef4ff';
  ctx.font = '500 26px Consolas, "Microsoft JhengHei", monospace';
  lines.forEach((l, i) => ctx.fillText(l, 48, 138 + i * 56));
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  return tex;
}

// Seamless warm ivory architectural microcement / honed limestone texture (NO grid lines, NO tiles!)
function makeSeamlessIvoryMicrocement() {
  const s = 512;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f3ece2';
  ctx.fillRect(0, 0, s, s);
  // Soft organic trowel clouds (microcement realism, completely seamless!)
  for (let i = 0; i < 160; i++) {
    const x = Math.random() * s;
    const y = Math.random() * s;
    const r = 24 + Math.random() * 68;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, i % 2 === 0 ? 'rgba(255,252,246,0.14)' : 'rgba(205,194,178,0.11)');
    g.addColorStop(1, 'rgba(243,236,226,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.MirroredRepeatWrapping;
  map.repeat.set(8, 8);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 16;
  return map;
}

// Realistic botanical leaf texture with central midrib & lateral veins
export function createBotanicalLeafTexture(baseHex = '#2f7235', highlightHex = '#5eb04f') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 512, 0, 0);
  g.addColorStop(0, '#1c4a21');
  g.addColorStop(0.5, baseHex);
  g.addColorStop(1, highlightHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 512);

  // Central midrib vein
  ctx.strokeStyle = 'rgba(180, 235, 140, 0.55)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(128, 512);
  ctx.lineTo(128, 12);
  ctx.stroke();

  // Delicate diagonal lateral veins
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(160, 220, 120, 0.35)';
  for (let y = 460; y > 40; y -= 28) {
    ctx.beginPath();
    ctx.moveTo(128, y);
    ctx.quadraticCurveTo(70, y - 16, 12, y - 42);
    ctx.moveTo(128, y);
    ctx.quadraticCurveTo(186, y - 16, 244, y - 42);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// Natural warm oak furniture wood grain texture
function makeNaturalOakGrain() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d4b080';
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 3) {
    ctx.fillStyle = y % 9 === 0 ? 'rgba(120, 82, 42, 0.14)' : 'rgba(255, 242, 220, 0.08)';
    ctx.fillRect(0, y, 512, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.MirroredRepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  return tex;
}

// Brushed architectural steel / aluminum texture for structural columns
function makeBrushedSteelTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 512, 0);
  g.addColorStop(0, '#bfc6cf');
  g.addColorStop(0.5, '#d5dce4');
  g.addColorStop(1, '#b5bdc7');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 2) {
    ctx.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(60,70,85,0.08)';
    ctx.fillRect(0, y, 512, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  return tex;
}

// Soft high-detail woven velvet/bouclé fabric texture + bump map for plush sofa
function makeVelvetFabricTextures(baseHex = '#1a4999') {
  const s = 512;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const ctx = c.getContext('2d');

  const b = document.createElement('canvas');
  b.width = b.height = s;
  const bctx = b.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, s, s);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, s, s);

  // Subtle diagonal woven textile threads (real upholstery look!)
  for (let y = 0; y < s; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.065)' : 'rgba(5,16,45,0.11)';
    ctx.fillRect(0, y, s, 2);
    bctx.fillStyle = y % 8 === 0 ? '#a8a8a8' : '#585858';
    bctx.fillRect(0, y, s, 2);
  }
  for (let x = 0; x < s; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(4,12,38,0.09)';
    ctx.fillRect(x, 0, 2, s);
    bctx.fillStyle = x % 8 === 0 ? '#9c9c9c' : '#646464';
    bctx.fillRect(x, 0, 2, s);
  }
  // Soft organic velvet sheen patches
  for (let i = 0; i < 65; i++) {
    const px = Math.random() * s, py = Math.random() * s, r = 20 + Math.random() * 60;
    const g = ctx.createRadialGradient(px, py, 2, px, py, r);
    g.addColorStop(0, i % 2 === 0 ? 'rgba(130,175,255,0.08)' : 'rgba(6,18,52,0.1)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(6, 6);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 16;

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(6, 6);
  return { map, bumpMap };
}

// Woven linen texture for plush throw pillows
export function createLinenPillowTexture(hex = '#f2ebe0') {
  const s = 256;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const ctx = c.getContext('2d');
  ctx.fillStyle = hex;
  ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < s; i += 4) {
    ctx.fillStyle = 'rgba(0,0,0,0.045)';
    ctx.fillRect(0, i, s, 1.5);
    ctx.fillRect(i, 0, 1.5, s);
  }
  // Subtle stitched seam border
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, s - 16, s - 16);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Realistic Fluted Travertine Marble + Gold Inlay Texture for 1F Reception Desk Front
export function createReceptionMarbleTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Warm honed Carrara / travertine marble base
  const g = ctx.createLinearGradient(0, 0, 1024, 512);
  g.addColorStop(0, '#efe9df');
  g.addColorStop(0.5, '#e6dfd3');
  g.addColorStop(1, '#f2ede4');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 512);

  // Organic delicate marble veining
  ctx.strokeStyle = 'rgba(155, 145, 130, 0.25)';
  for (let i = 0; i < 18; i++) {
    ctx.lineWidth = 1.5 + Math.random() * 3;
    ctx.beginPath();
    let x = Math.random() * 1024;
    let y = Math.random() * 512;
    ctx.moveTo(x, y);
    for (let s = 0; s < 6; s++) {
      x += 60 + Math.random() * 110;
      y += (Math.random() - 0.5) * 85;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Architectural vertical fluted grooves along the lower front panel
  for (let x = 0; x < 1024; x += 16) {
    ctx.fillStyle = 'rgba(110, 100, 88, 0.14)';
    ctx.fillRect(x, 0, 3, 512);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.fillRect(x + 3, 0, 2, 512);
  }

  // Subtle champagne-gold center badge
  ctx.fillStyle = 'rgba(20, 26, 38, 0.85)';
  ctx.beginPath();
  ctx.roundRect(352, 185, 320, 110, 14);
  ctx.fill();
  ctx.strokeStyle = '#d4be92';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f5efe6';
  ctx.font = '700 32px "Segoe UI", Arial, sans-serif';
  ctx.fillText('GOOGLE X · CONCIERGE', 512, 232);
  ctx.fillStyle = '#6ef0c8';
  ctx.font = '500 22px "Microsoft JhengHei", sans-serif';
  ctx.fillText('雙予宙登月研究總部接待台', 512, 268);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  return tex;
}

// High-Resolution Live Monitor Screen Texture (Left: Telemetry, Right: Mission Hub)
export function createMonitorDashboardTexture(variant = 'left') {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 576;
  const ctx = c.getContext('2d');

  // Deep crisp OLED dashboard background
  const bg = ctx.createLinearGradient(0, 0, 1024, 576);
  bg.addColorStop(0, '#0a1220');
  bg.addColorStop(1, '#101d32');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 576);

  // Top status bar
  ctx.fillStyle = '#14243d';
  ctx.fillRect(0, 0, 1024, 62);
  ctx.fillStyle = '#6ef0c8';
  ctx.font = '700 24px "Segoe UI", "Microsoft JhengHei", sans-serif';
  ctx.fillText(
    variant === 'left'
      ? '🚀 GOOGLE X · 雙予宙登月總部 即時指揮中心'
      : '🧠 雙予宙實驗室 · 今日重點任務與靈魂橋接',
    28,
    40
  );
  ctx.fillStyle = '#ebd7ad';
  ctx.font = '600 20px Consolas, monospace';
  ctx.fillText('LIVE · CLICK TO EXPAND', 755, 39);

  if (variant === 'left') {
    const cards = [
      { title: '⚛️ Quantum AI', val: '15.0 mK', sub: '1,024 Qubits 穩定運行', col: '#6ec8ff' },
      { title: '🌀 4D 超維度世界', val: 'W-AXIS OK', sub: 'Tesseract 躍遷門開啟', col: '#c8a2ff' },
      { title: '🔴 火星生態穹頂', val: 'O₂ 21.0%', sub: '水耕閉環驗證 94%', col: '#ff966b' },
      { title: '⚡ 特斯拉客座工坊', val: '142.8 kHz', sub: '無線輸電效率 96.4%', col: '#6ef0c8' },
    ];
    cards.forEach((cd, i) => {
      const cx = 32 + (i % 2) * 492;
      const cy = 92 + Math.floor(i / 2) * 208;
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.beginPath(); ctx.roundRect(cx, cy, 468, 184, 16); ctx.fill();
      ctx.strokeStyle = cd.col;
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = cd.col;
      ctx.font = '700 26px "Microsoft JhengHei", sans-serif';
      ctx.fillText(cd.title, cx + 24, cy + 44);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 44px Consolas, monospace';
      ctx.fillText(cd.val, cx + 24, cy + 106);
      ctx.fillStyle = '#b9c8dc';
      ctx.font = '500 22px "Microsoft JhengHei", sans-serif';
      ctx.fillText(cd.sub, cx + 24, cy + 152);
    });
  } else {
    const items = [
      '✅ [已完成] 32m 挑高寫實 Google 總部 ＋ 矽谷實景全景窗',
      '✅ [已完成] 4D 超維度世界（W 軸超球體切片 ＋ 時空殘影）',
      '✅ [已完成] 2D 轉 3D 空間編輯器（自動碰撞 ＋ JSON 匯出）',
      '✅ [已完成] 真實 Google Earth 衛星雲圖全息地球儀',
      '🔥 [進行中] 與 Google AI Studio 室外園區「靈魂護照」串接',
      '👆 點擊此螢幕開啟【巨型全息互動主控大螢幕】',
    ];
    items.forEach((line, idx) => {
      const y = 112 + idx * 72;
      ctx.fillStyle = idx === 5 ? 'rgba(110, 240, 200, 0.16)' : 'rgba(255, 255, 255, 0.04)';
      ctx.beginPath(); ctx.roundRect(32, y - 34, 960, 56, 12); ctx.fill();
      ctx.fillStyle = idx === 5 ? '#6ef0c8' : idx === 4 ? '#ffd06b' : '#f2f5fa';
      ctx.font = idx === 5 ? '700 24px "Microsoft JhengHei", sans-serif' : '500 24px "Microsoft JhengHei", sans-serif';
      ctx.fillText(line, 52, y);
    });
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  return tex;
}

// Realistic procedural Earth texture (oceans, continents, clouds) & Cratered Moon texture
export function createEarthTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');
  const ocean = ctx.createLinearGradient(0, 0, 0, 512);
  ocean.addColorStop(0, '#1e5aa8');
  ocean.addColorStop(0.5, '#1969c4');
  ocean.addColorStop(1, '#184b91');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, 1024, 512);

  // Stylized realistic continents
  const landBlobs = [
    [220, 180, 95, 65], [270, 290, 55, 80], [520, 160, 110, 58],
    [550, 270, 72, 78], [740, 185, 130, 72], [810, 340, 62, 42],
  ];
  landBlobs.forEach(([x, y, rx, ry]) => {
    const lg = ctx.createRadialGradient(x, y, 8, x, y, Math.max(rx, ry));
    lg.addColorStop(0, '#4f9c54');
    lg.addColorStop(0.65, '#3b7f48');
    lg.addColorStop(1, '#b8a574');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0.2, 0, Math.PI * 2);
    ctx.fill();
  });

  // Polar ice caps
  ctx.fillStyle = 'rgba(240, 248, 255, 0.85)';
  ctx.fillRect(0, 0, 1024, 28);
  ctx.fillRect(0, 484, 1024, 28);

  // Soft swirling white clouds
  for (let i = 0; i < 48; i++) {
    const cx = Math.random() * 1024;
    const cy = 40 + Math.random() * 432;
    const rw = 30 + Math.random() * 90;
    const rh = 8 + Math.random() * 18;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rw, rh, (Math.random() - 0.5) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMoonTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d6d2c9';
  ctx.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 90; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 256;
    const r = 3 + Math.random() * 18;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(130, 126, 118, 0.35)' : 'rgba(165, 160, 152, 0.25)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Exported textures for Floorplan-to-3D floor material selector
export function createFloorplanFloorMaterials() {
  const oak = makeHerringboneOak(6);
  const marble = makeTerrazzo(6);
  const gCanvas = document.createElement('canvas');
  gCanvas.width = gCanvas.height = 512;
  const gctx = gCanvas.getContext('2d');
  gctx.fillStyle = '#6da358';
  gctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4000; i++) {
    gctx.fillStyle = i % 2 === 0 ? 'rgba(145, 196, 108, 0.28)' : 'rgba(65, 118, 52, 0.25)';
    gctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 6);
  }
  const grassTex = new THREE.CanvasTexture(gCanvas);
  grassTex.wrapS = grassTex.wrapT = THREE.RepeatWrapping;
  grassTex.repeat.set(6, 6);
  grassTex.colorSpace = THREE.SRGBColorSpace;

  return {
    oak: new THREE.MeshStandardMaterial({ map: oak.map, bumpMap: oak.bumpMap, bumpScale: 0.02, roughness: 0.32 }),
    marble: new THREE.MeshStandardMaterial({ map: marble, roughness: 0.18, metalness: 0.08 }),
    grass: new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.9 }),
  };
}

// Detailed Matte-Titanium TPU Supercomputer Rack texture with cooling louver grilles & status LEDs
export function createTPURackTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 1024;
  const ctx = c.getContext('2d');

  // Matte brushed dark-titanium chassis
  const bg = ctx.createLinearGradient(0, 0, 512, 1024);
  bg.addColorStop(0, '#222a38');
  bg.addColorStop(0.5, '#19202c');
  bg.addColorStop(1, '#121822');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 1024);

  // Metallic outer bevel frame
  ctx.strokeStyle = '#3d4a5e';
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, 492, 1004);

  // 8 server blade modules with fine horizontal cooling vent grilles & status LEDs
  for (let m = 0; m < 8; m++) {
    const y0 = 44 + m * 116;
    ctx.fillStyle = '#111720';
    ctx.fillRect(36, y0, 440, 96);
    ctx.strokeStyle = '#2d394b';
    ctx.lineWidth = 3;
    ctx.strokeRect(36, y0, 440, 96);

    // Fine cooling louver vent slots
    ctx.fillStyle = '#080c12';
    for (let v = 0; v < 6; v++) {
      ctx.fillRect(56, y0 + 16 + v * 12, 300, 6);
    }

    // Crisp micro status LEDs on right side of each blade
    const ledCols = ['#42f5b8', '#3ecaff', m % 3 === 0 ? '#ffd06b' : '#42f5b8'];
    ledCols.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(386 + i * 24, y0 + 38, 12, 12);
    });
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  return tex;
}

// Mini Holographic Telemetry Screen mounted on front of TPU racks
export function createMiniHoloTelemetryTexture(rackLabel = 'TPU v6 · POD-01') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(10, 20, 36, 0.92)';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#42f5b8';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 500, 244);

  ctx.fillStyle = '#42f5b8';
  ctx.font = '700 32px Consolas, monospace';
  ctx.fillText(rackLabel, 26, 52);

  ctx.fillStyle = '#a8ecff';
  ctx.font = '500 24px Consolas, monospace';
  ctx.fillText('TEMP: 14.8 mK  LOAD: 96.4%', 26, 104);
  ctx.fillText('Q-LINK: SYNCED · 4.2 Tbps', 26, 146);

  // Mini live waveform bar graph
  for (let i = 0; i < 18; i++) {
    const h = 18 + Math.round((Math.sin(i * 0.9) * 0.5 + 0.5) * 44);
    ctx.fillStyle = i % 3 === 0 ? '#3ecaff' : '#42f5b8';
    ctx.fillRect(28 + i * 25, 226 - h, 16, h);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Floating 3D World-Space [E] Interaction Prompt Sprite Texture
export function createFloatingEPromptTexture(label) {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 640, 128);

  // Frosted dark glass pill
  ctx.fillStyle = 'rgba(12, 18, 30, 0.86)';
  ctx.beginPath();
  ctx.roundRect(16, 20, 608, 88, 22);
  ctx.fill();
  ctx.strokeStyle = 'rgba(110, 240, 200, 0.85)';
  ctx.lineWidth = 4;
  ctx.stroke();

  // [E] key badge
  ctx.fillStyle = '#d4c098';
  ctx.beginPath();
  ctx.roundRect(38, 38, 52, 52, 12);
  ctx.fill();
  ctx.fillStyle = '#141923';
  ctx.font = '800 32px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('E', 64, 65);

  // Action text
  ctx.fillStyle = '#f5efe6';
  ctx.font = '600 28px "Segoe UI", "Microsoft JhengHei", sans-serif';
  ctx.textAlign = 'left';
  const clipped = label.length > 18 ? label.slice(0, 18) + '…' : label;
  ctx.fillText(clipped, 108, 65);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createArchitecturalMaterials() {
  const woodSlats = makeWoodSlats(5, 1);
  const darkFloor = makeDarkTechFloor(12);
  const mars = makeMarsRegolith();
  const microcementTex = makeSeamlessIvoryMicrocement();
  const oakGrainTex = makeNaturalOakGrain();
  const brushedSteelTex = makeBrushedSteelTexture();
  const velvet = makeVelvetFabricTextures('#1a4999');

  // Seamless, ultra-clean warm ivory microcement floor with subtle natural stone trowel texture (NO grids!)
  const seamlessIvoryFloor = new THREE.MeshStandardMaterial({
    map: microcementTex,
    color: 0xffffff,
    roughness: 0.44,
    metalness: 0.02,
    envMapIntensity: 0.45,
  });

  return {
    herringboneOak: seamlessIvoryFloor,
    terrazzo: seamlessIvoryFloor,
    // Vertical Natural Oak Timber Slats (Real Google Taiwan Meeting Pod!)
    woodSlats: new THREE.MeshStandardMaterial({
      map: woodSlats.map,
      bumpMap: woodSlats.bumpMap,
      bumpScale: 0.09,
      roughness: 0.55,
      metalness: 0.03,
      envMapIntensity: 0.5,
    }),
    darkTechFloor: new THREE.MeshStandardMaterial({
      map: darkFloor,
      roughness: 0.32,
      metalness: 0.25,
      envMapIntensity: 0.65,
    }),
    marsSoil: new THREE.MeshStandardMaterial({
      map: mars,
      roughness: 0.94,
      metalness: 0.02,
    }),
    lightOak: new THREE.MeshStandardMaterial({
      map: oakGrainTex,
      roughness: 0.42,
      metalness: 0.03,
    }),
    walnut: new THREE.MeshStandardMaterial({
      color: 0x3b2316,
      roughness: 0.46,
      metalness: 0.04,
    }),
    architecturalWhite: new THREE.MeshStandardMaterial({
      color: 0xf4efe8,
      roughness: 0.44,
      metalness: 0.03,
      envMapIntensity: 0.5,
    }),
    concrete: new THREE.MeshStandardMaterial({
      color: 0xc2c6cc,
      roughness: 0.68,
      metalness: 0.04,
      envMapIntensity: 0.45,
    }),
    anodizedAluminum: new THREE.MeshStandardMaterial({
      map: brushedSteelTex,
      color: 0xd0d6de,
      roughness: 0.28,
      metalness: 0.85,
      envMapIntensity: 0.95,
    }),
    darkSteel: new THREE.MeshStandardMaterial({
      color: 0x1c222d,
      roughness: 0.32,
      metalness: 0.82,
      envMapIntensity: 0.85,
    }),
    champagneGold: new THREE.MeshStandardMaterial({
      color: 0xcfb78a,
      roughness: 0.25,
      metalness: 0.88,
      envMapIntensity: 1.0,
    }),
    quantumGold: new THREE.MeshStandardMaterial({
      color: 0xf0c762,
      roughness: 0.16,
      metalness: 0.95,
      envMapIntensity: 1.2,
    }),
    copper: new THREE.MeshStandardMaterial({
      color: 0xc46b39,
      roughness: 0.22,
      metalness: 0.9,
      envMapIntensity: 1.0,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xc49e44,
      roughness: 0.26,
      metalness: 0.88,
      envMapIntensity: 1.0,
    }),
    cobaltSofa: new THREE.MeshStandardMaterial({
      map: velvet.map,
      bumpMap: velvet.bumpMap,
      bumpScale: 0.03,
      roughness: 0.9,
      metalness: 0.02,
    }),
    // Crystal-clear architectural glass (zero milky haze!)
    curtainGlass: new THREE.MeshPhysicalMaterial({
      color: 0x7aa9c9,
      transparent: true,
      opacity: 0.16,
      roughness: 0.05,
      metalness: 0.12,
      envMapIntensity: 1.1,
      depthWrite: false,
    }),
    clearGlass: new THREE.MeshPhysicalMaterial({
      color: 0xd4eaf7,
      transparent: true,
      opacity: 0.14,
      roughness: 0.05,
      metalness: 0.08,
      envMapIntensity: 0.9,
      depthWrite: false,
    }),
    // Crisp, controlled accent LEDs (no washed-out glare)
    ledWarm: new THREE.MeshStandardMaterial({
      color: 0xfff4de,
      emissive: 0xffd99c,
      emissiveIntensity: 0.85,
      roughness: 0.2,
    }),
    ledCyan: new THREE.MeshStandardMaterial({
      color: 0x7ce2ff,
      emissive: 0x2cb8f5,
      emissiveIntensity: 1.1,
      roughness: 0.2,
    }),
    ledMint: new THREE.MeshStandardMaterial({
      color: 0x8efad3,
      emissive: 0x2de0a0,
      emissiveIntensity: 1.0,
      roughness: 0.2,
    }),
    ledViolet: new THREE.MeshStandardMaterial({
      color: 0xc9a8ff,
      emissive: 0x8d52f5,
      emissiveIntensity: 1.1,
      roughness: 0.2,
    }),
  };
}
