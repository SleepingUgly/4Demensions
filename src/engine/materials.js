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

export function createArchitecturalMaterials() {
  const herringbone = makeHerringboneOak(12);
  const woodSlats = makeWoodSlats(5, 1);
  const terrazzo = makeTerrazzo(28);
  const darkFloor = makeDarkTechFloor(12);
  const mars = makeMarsRegolith();

  return {
    // High-gloss clearcoat Herringbone Oak (Real Google Lobby!)
    herringboneOak: new THREE.MeshPhysicalMaterial({
      map: herringbone.map,
      bumpMap: herringbone.bumpMap,
      bumpScale: 0.022,
      roughness: 0.24,
      metalness: 0.04,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14,
      envMapIntensity: 1.35,
    }),
    // Clearcoat Polished Architectural Grey Terrazzo
    terrazzo: new THREE.MeshPhysicalMaterial({
      map: terrazzo,
      roughness: 0.16,
      metalness: 0.08,
      clearcoat: 0.78,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.4,
    }),
    // Vertical Natural Oak Timber Slats (Real Google Taiwan Meeting Pod!)
    woodSlats: new THREE.MeshStandardMaterial({
      map: woodSlats.map,
      bumpMap: woodSlats.bumpMap,
      bumpScale: 0.09,
      roughness: 0.48,
      metalness: 0.04,
      envMapIntensity: 0.9,
    }),
    darkTechFloor: new THREE.MeshPhysicalMaterial({
      map: darkFloor,
      roughness: 0.18,
      metalness: 0.3,
      clearcoat: 0.65,
      clearcoatRoughness: 0.15,
      envMapIntensity: 1.3,
    }),
    marsSoil: new THREE.MeshStandardMaterial({
      map: mars,
      roughness: 0.94,
      metalness: 0.02,
    }),
    lightOak: new THREE.MeshPhysicalMaterial({
      color: 0xd4b282,
      roughness: 0.36,
      metalness: 0.04,
      clearcoat: 0.35,
      clearcoatRoughness: 0.25,
    }),
    walnut: new THREE.MeshStandardMaterial({
      color: 0x3d2517,
      roughness: 0.42,
      metalness: 0.05,
    }),
    architecturalWhite: new THREE.MeshStandardMaterial({
      color: 0xf1efea,
      roughness: 0.38,
      metalness: 0.04,
      envMapIntensity: 0.95,
    }),
    concrete: new THREE.MeshStandardMaterial({
      color: 0xc2c7cd,
      roughness: 0.65,
      metalness: 0.05,
      envMapIntensity: 0.8,
    }),
    anodizedAluminum: new THREE.MeshStandardMaterial({
      color: 0xcad1da,
      roughness: 0.24,
      metalness: 0.88,
      envMapIntensity: 1.5,
    }),
    darkSteel: new THREE.MeshStandardMaterial({
      color: 0x1e2530,
      roughness: 0.28,
      metalness: 0.88,
      envMapIntensity: 1.35,
    }),
    champagneGold: new THREE.MeshStandardMaterial({
      color: 0xd4be92,
      roughness: 0.2,
      metalness: 0.92,
      envMapIntensity: 1.6,
    }),
    quantumGold: new THREE.MeshStandardMaterial({
      color: 0xf4cd6c,
      roughness: 0.14,
      metalness: 0.97,
      envMapIntensity: 1.75,
    }),
    copper: new THREE.MeshStandardMaterial({
      color: 0xc86d3b,
      roughness: 0.2,
      metalness: 0.92,
      envMapIntensity: 1.5,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xc7a146,
      roughness: 0.24,
      metalness: 0.9,
      envMapIntensity: 1.5,
    }),
    cobaltSofa: new THREE.MeshStandardMaterial({
      color: 0x17489e,
      roughness: 0.88,
      metalness: 0.02,
    }),
    // Realistic Blue-Grey Reflective Curtain-Wall Architectural Glass
    curtainGlass: new THREE.MeshPhysicalMaterial({
      color: 0x8bb8d6,
      transparent: true,
      opacity: 0.28,
      roughness: 0.03,
      metalness: 0.18,
      reflectivity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      envMapIntensity: 1.9,
      depthWrite: false,
    }),
    clearGlass: new THREE.MeshPhysicalMaterial({
      color: 0xdcf0fa,
      transparent: true,
      opacity: 0.2,
      roughness: 0.04,
      metalness: 0.1,
      clearcoat: 1.0,
      envMapIntensity: 1.6,
      depthWrite: false,
    }),
    // Bloom-calibrated emissive materials (trigger subtle UnrealBloomPass glow!)
    ledWarm: new THREE.MeshStandardMaterial({
      color: 0xfff6e5,
      emissive: 0xffe4b5,
      emissiveIntensity: 2.0,
      roughness: 0.1,
    }),
    ledCyan: new THREE.MeshStandardMaterial({
      color: 0xa8ecff,
      emissive: 0x3ecaff,
      emissiveIntensity: 2.2,
      roughness: 0.1,
    }),
    ledMint: new THREE.MeshStandardMaterial({
      color: 0xb5ffe5,
      emissive: 0x42f5b8,
      emissiveIntensity: 2.1,
      roughness: 0.1,
    }),
    ledViolet: new THREE.MeshStandardMaterial({
      color: 0xdec7ff,
      emissive: 0xa46eff,
      emissiveIntensity: 2.3,
      roughness: 0.1,
    }),
  };
}
