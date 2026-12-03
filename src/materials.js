import * as THREE from 'three';

// 1. Real Google Lobby Diagonal Herringbone / Chevron Warm Oak Parquet + Bump Map
export function createHerringboneOakTextures(repeat = 14) {
  const size = 1024;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d');

  ctx.fillStyle = '#c89b66';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  const cols = 8;
  const rows = 16;
  const cw = size / cols;
  const rh = size / rows;
  const palette = ['#d4a772', '#c7965d', '#deb682', '#be8a52', '#cfa06b'];

  for (let c = 0; c < cols; c++) {
    const dir = c % 2 === 0 ? 1 : -1;
    for (let r = -1; r <= rows; r++) {
      const x0 = c * cw;
      const y0 = r * rh;
      const shift = dir * (cw * 0.45);
      const col = palette[(c * 7 + r * 3 + 100) % palette.length];

      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0 + cw, y0 + shift);
      ctx.lineTo(x0 + cw, y0 + shift + rh);
      ctx.lineTo(x0, y0 + rh);
      ctx.closePath();
      ctx.fillStyle = col;
      ctx.fill();

      // Subtle wood grain streaks
      ctx.strokeStyle = 'rgba(95, 60, 28, 0.24)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Bump seam
      bctx.beginPath();
      bctx.moveTo(x0, y0);
      bctx.lineTo(x0 + cw, y0 + shift);
      bctx.lineTo(x0 + cw, y0 + shift + rh);
      bctx.lineTo(x0, y0 + rh);
      bctx.closePath();
      bctx.strokeStyle = '#202020';
      bctx.lineWidth = 3;
      bctx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeat, repeat);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(repeat, repeat);
  bumpMap.anisotropy = 8;

  return { map, bumpMap };
}

// 2. Vertical Natural Oak Timber-Slat Cladding (Real Google Taiwan Meeting Pods)
export function createWoodSlatTextures(repeatX = 4, repeatY = 1) {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  const b = document.createElement('canvas');
  b.width = size;
  b.height = size;
  const bctx = b.getContext('2d');

  // Dark acoustic felt backing behind timber slats
  ctx.fillStyle = '#2b241d';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#151515';
  bctx.fillRect(0, 0, size, size);

  const slats = 16;
  const pitch = size / slats;
  const slatW = pitch * 0.72;

  for (let i = 0; i < slats; i++) {
    const x = i * pitch + (pitch - slatW) / 2;
    const tone = i % 3 === 0 ? '#d8b78b' : i % 3 === 1 ? '#cfa97a' : '#dfc198';
    ctx.fillStyle = tone;
    ctx.fillRect(x, 0, slatW, size);

    // Fine vertical wood grain
    ctx.fillStyle = 'rgba(110, 75, 42, 0.14)';
    for (let g = 0; g < 6; g++) {
      ctx.fillRect(x + Math.random() * slatW, 0, 1.2, size);
    }

    // Highlight edge for depth
    ctx.fillStyle = 'rgba(255, 245, 225, 0.25)';
    ctx.fillRect(x, 0, 2, size);

    bctx.fillStyle = '#e5e5e5';
    bctx.fillRect(x, 0, slatW, size);
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(repeatX, repeatY);
  return { map, bumpMap };
}

// 3. Polished Light-Grey Architectural Terrazzo Floor
export function createArchitecturalFloorTexture(repeat = 24) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 1024, 1024);
  grad.addColorStop(0, '#dfe2e5');
  grad.addColorStop(0.5, '#d6dade');
  grad.addColorStop(1, '#e3e5e8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  for (let i = 0; i < 5000; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const r = 0.7 + Math.random() * 2.4;
    const pick = i % 4;
    ctx.fillStyle =
      pick === 0
        ? 'rgba(255,255,255,0.34)'
        : pick === 1
        ? 'rgba(130,138,148,0.18)'
        : pick === 2
        ? 'rgba(90,98,108,0.14)'
        : 'rgba(195,186,172,0.16)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(110, 118, 126, 0.28)';
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, 1024, 1024);
  ctx.beginPath();
  ctx.moveTo(512, 0); ctx.lineTo(512, 1024);
  ctx.moveTo(0, 512); ctx.lineTo(1024, 512);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createDarkTechFloorTexture(repeat = 12) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#141a24';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 1200; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.2)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  ctx.strokeStyle = 'rgba(110, 200, 255, 0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 510, 510);
  ctx.beginPath();
  ctx.moveTo(256, 0); ctx.lineTo(256, 512);
  ctx.moveTo(0, 256); ctx.lineTo(512, 256);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createWoodTexture(repeatX = 8, repeatY = 8) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#c8a678';
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 48) {
    ctx.fillStyle = y % 96 === 0 ? '#be9a6b' : '#d2b285';
    ctx.fillRect(0, y, 512, 46);
    ctx.fillStyle = 'rgba(85, 58, 32, 0.16)';
    for (let g = 0; g < 22; g++) {
      ctx.fillRect(0, y + Math.random() * 45, 512, 1.2);
    }
    ctx.fillStyle = 'rgba(62, 42, 22, 0.34)';
    ctx.fillRect(0, y + 46, 512, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createMarsSoilTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#8d3b22');
  grad.addColorStop(0.5, '#a84b2c');
  grad.addColorStop(1, '#752e19');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 3200; i++) {
    const r = 1 + Math.random() * 3.8;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(52,16,8,0.32)' : 'rgba(218,118,72,0.24)';
    ctx.beginPath();
    ctx.arc(Math.random() * 512, Math.random() * 512, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Textured 4-Color Google G Emblem for mounting onto Wood-Slat Meeting Pods
export function createGoogleGEmblemTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);

  const cx = 256, cy = 256, r = 175, lw = 68;
  ctx.lineWidth = lw;
  ctx.lineCap = 'butt';

  // Red top-left
  ctx.strokeStyle = '#EA4335';
  ctx.beginPath();
  ctx.arc(cx, cy, r, -Math.PI * 0.85, -Math.PI * 0.2);
  ctx.stroke();

  // Yellow left
  ctx.strokeStyle = '#FBBC05';
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI * 0.65, Math.PI * 1.16);
  ctx.stroke();

  // Green bottom
  ctx.strokeStyle = '#34A853';
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI * 0.12, Math.PI * 0.66);
  ctx.stroke();

  // Blue right arc + crossbar
  ctx.strokeStyle = '#4285F4';
  ctx.beginPath();
  ctx.arc(cx, cy, r, -Math.PI * 0.04, Math.PI * 0.16);
  ctx.stroke();

  ctx.fillStyle = '#4285F4';
  ctx.fillRect(cx, cy - lw / 2, r + lw / 2 - 4, lw);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createSignTexture({
  width = 1024,
  height = 256,
  bg = '#121826',
  borderColor = '#d4c098',
  title = '',
  subtitle = '',
  titleColor = '#f5efe6',
  subtitleColor = '#6ef0c8',
  align = 'center',
  fontSize = 62,
  subFontSize = 32,
  transparent = false,
}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (!transparent) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);
  } else {
    ctx.clearRect(0, 0, width, height);
  }

  if (borderColor) {
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, width - 20, height - 20);
  }

  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  const x = align === 'center' ? width / 2 : 48;

  ctx.fillStyle = titleColor;
  ctx.font = `700 ${fontSize}px "Segoe UI", "Microsoft JhengHei", sans-serif`;
  ctx.fillText(title, x, subtitle ? height * 0.4 : height * 0.5);

  if (subtitle) {
    ctx.fillStyle = subtitleColor;
    ctx.font = `500 ${subFontSize}px "Segoe UI", "Microsoft JhengHei", sans-serif`;
    ctx.fillText(subtitle, x, height * 0.72);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createGoogleXLogoTexture({
  width = 1024,
  height = 280,
  bg = '#141a28',
  borderColor = '#d4c098',
  subtitle = '雙予宙登月研究總部 · MOONSHOT CAMPUS',
}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  if (borderColor) {
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, width - 20, height - 20);
  }

  const letters = [
    { ch: 'G', color: '#4285F4' },
    { ch: 'o', color: '#EA4335' },
    { ch: 'o', color: '#FBBC05' },
    { ch: 'g', color: '#4285F4' },
    { ch: 'l', color: '#34A853' },
    { ch: 'e', color: '#EA4335' },
    { ch: ' ', color: '#ffffff' },
    { ch: 'X', color: '#d4c098' },
  ];

  ctx.font = '800 92px "Segoe UI", Arial, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const totalW = letters.reduce((acc, l) => acc + ctx.measureText(l.ch).width, 0);
  let curX = (width - totalW) / 2;
  const yTop = subtitle ? height * 0.41 : height * 0.5;

  letters.forEach((l) => {
    ctx.fillStyle = l.color;
    ctx.fillText(l.ch, curX, yTop);
    curX += ctx.measureText(l.ch).width;
  });

  if (subtitle) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#5bd6b2';
    ctx.font = '600 30px "Segoe UI", "Microsoft JhengHei", sans-serif';
    ctx.fillText(subtitle, width / 2, height * 0.78);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createFormulaBoardTexture(title, lines, accent = '#6ec8ff') {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0c1320';
  ctx.fillRect(0, 0, 1024, 512);

  ctx.strokeStyle = 'rgba(110, 200, 255, 0.08)';
  ctx.lineWidth = 1;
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
  ctx.font = '700 38px "Segoe UI", "Microsoft JhengHei", sans-serif';
  ctx.fillText(title, 44, 72);

  ctx.fillStyle = '#edf3ff';
  ctx.font = '500 28px Consolas, "Microsoft JhengHei", monospace';
  lines.forEach((line, idx) => {
    ctx.fillText(line, 48, 138 + idx * 54);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createSharedMaterials() {
  const floorTex = createArchitecturalFloorTexture(24);
  const darkFloorTex = createDarkTechFloorTexture(12);
  const woodTex = createWoodTexture(8, 8);
  const marsTex = createMarsSoilTexture();
  const herringbone = createHerringboneOakTextures(12);
  const woodSlats = createWoodSlatTextures(4, 1);

  return {
    herringboneOak: new THREE.MeshStandardMaterial({
      map: herringbone.map,
      bumpMap: herringbone.bumpMap,
      bumpScale: 0.025,
      roughness: 0.24,
      metalness: 0.08,
      envMapIntensity: 1.25,
    }),
    woodSlats: new THREE.MeshStandardMaterial({
      map: woodSlats.map,
      bumpMap: woodSlats.bumpMap,
      bumpScale: 0.08,
      roughness: 0.52,
      metalness: 0.04,
      envMapIntensity: 0.9,
    }),
    cobaltFabric: new THREE.MeshStandardMaterial({
      color: 0x1c4b9c,
      roughness: 0.88,
      metalness: 0.02,
    }),
    ivoryWall: new THREE.MeshStandardMaterial({
      color: 0xece8e2,
      roughness: 0.45,
      metalness: 0.05,
      envMapIntensity: 0.9,
    }),
    ivorySmooth: new THREE.MeshStandardMaterial({
      color: 0xf4f1ec,
      roughness: 0.22,
      metalness: 0.1,
      envMapIntensity: 1.15,
    }),
    concrete: new THREE.MeshStandardMaterial({
      color: 0xc8ccd0,
      roughness: 0.68,
      metalness: 0.05,
      envMapIntensity: 0.75,
    }),
    steelBeam: new THREE.MeshStandardMaterial({
      color: 0xd0d6de,
      roughness: 0.26,
      metalness: 0.86,
      envMapIntensity: 1.35,
    }),
    champagneGold: new THREE.MeshStandardMaterial({
      color: 0xcfb88c,
      roughness: 0.22,
      metalness: 0.88,
      envMapIntensity: 1.45,
    }),
    brightGold: new THREE.MeshStandardMaterial({
      color: 0xf0c96e,
      roughness: 0.16,
      metalness: 0.95,
      envMapIntensity: 1.5,
    }),
    copper: new THREE.MeshStandardMaterial({
      color: 0xc46e3c,
      roughness: 0.22,
      metalness: 0.9,
      envMapIntensity: 1.4,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xc29c44,
      roughness: 0.26,
      metalness: 0.88,
      envMapIntensity: 1.35,
    }),
    titanium: new THREE.MeshStandardMaterial({
      color: 0x2e3746,
      roughness: 0.28,
      metalness: 0.86,
      envMapIntensity: 1.3,
    }),
    darkMetal: new THREE.MeshStandardMaterial({
      color: 0x161d28,
      roughness: 0.26,
      metalness: 0.88,
      envMapIntensity: 1.25,
    }),
    walnutWood: new THREE.MeshStandardMaterial({
      color: 0x452b1c,
      roughness: 0.48,
      metalness: 0.06,
    }),
    lightOak: new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.36,
      metalness: 0.05,
      envMapIntensity: 0.95,
    }),
    mainFloor: new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.14,
      metalness: 0.14,
      envMapIntensity: 1.3,
    }),
    techFloor: new THREE.MeshStandardMaterial({
      map: darkFloorTex,
      roughness: 0.18,
      metalness: 0.34,
      envMapIntensity: 1.25,
    }),
    marsSoil: new THREE.MeshStandardMaterial({
      map: marsTex,
      roughness: 0.94,
      metalness: 0.02,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x9fc7e0,
      transparent: true,
      opacity: 0.24,
      roughness: 0.04,
      metalness: 0.16,
      reflectivity: 0.95,
      envMapIntensity: 1.7,
      depthWrite: false,
    }),
    glassDark: new THREE.MeshPhysicalMaterial({
      color: 0x3f7091,
      transparent: true,
      opacity: 0.32,
      roughness: 0.05,
      metalness: 0.22,
      envMapIntensity: 1.5,
      depthWrite: false,
    }),
    glowWarm: new THREE.MeshStandardMaterial({
      color: 0xfff3d6,
      emissive: 0xffdf9e,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    }),
    glowCyan: new THREE.MeshStandardMaterial({
      color: 0x9ae4ff,
      emissive: 0x3ec6ff,
      emissiveIntensity: 1.7,
      roughness: 0.2,
    }),
    glowMint: new THREE.MeshStandardMaterial({
      color: 0xa7ffdf,
      emissive: 0x3ff0b2,
      emissiveIntensity: 1.6,
      roughness: 0.2,
    }),
    glowViolet: new THREE.MeshStandardMaterial({
      color: 0xd3b8ff,
      emissive: 0x9b6bff,
      emissiveIntensity: 1.8,
      roughness: 0.2,
    }),
    glowMars: new THREE.MeshStandardMaterial({
      color: 0xffb38a,
      emissive: 0xff6e38,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    }),
  };
}
