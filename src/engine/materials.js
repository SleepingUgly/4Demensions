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

export function createArchitecturalMaterials() {
  const woodSlats = makeWoodSlats(5, 1);
  const darkFloor = makeDarkTechFloor(12);
  const mars = makeMarsRegolith();
  const microcementTex = makeSeamlessIvoryMicrocement();
  const oakGrainTex = makeNaturalOakGrain();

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
      color: 0xbac2cc,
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
      color: 0x164496,
      roughness: 0.88,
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
