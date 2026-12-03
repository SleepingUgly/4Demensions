import * as THREE from 'three';

// Procedural Architectural Terrazzo / Honed Limestone texture with subtle veining & tile joints
export function createArchitecturalFloorTexture(repeat = 22) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  // Warm architectural travertine/terrazzo base
  const grad = ctx.createLinearGradient(0, 0, 1024, 1024);
  grad.addColorStop(0, '#e5dfd5');
  grad.addColorStop(0.5, '#dcd5c9');
  grad.addColorStop(1, '#e8e2d8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Fine mineral aggregate flecks (terrazzo realism)
  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const r = 0.8 + Math.random() * 2.6;
    const pick = i % 4;
    ctx.fillStyle =
      pick === 0
        ? 'rgba(255,252,246,0.32)'
        : pick === 1
        ? 'rgba(155,144,130,0.16)'
        : pick === 2
        ? 'rgba(115,105,94,0.12)'
        : 'rgba(212,192,152,0.18)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle architectural expansion joints (2x2 large-format slabs)
  ctx.strokeStyle = 'rgba(120, 112, 102, 0.32)';
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, 1024, 1024);
  ctx.beginPath();
  ctx.moveTo(512, 0);
  ctx.lineTo(512, 1024);
  ctx.moveTo(0, 512);
  ctx.lineTo(1024, 512);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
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

  ctx.fillStyle = '#151b26';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 1200; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.18)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  ctx.strokeStyle = 'rgba(110, 200, 255, 0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 510, 510);
  ctx.beginPath();
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 512);
  ctx.moveTo(0, 256);
  ctx.lineTo(512, 256);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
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

  ctx.fillStyle = '#c8a97e';
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 48) {
    ctx.fillStyle = y % 96 === 0 ? '#bfa074' : '#d1b58b';
    ctx.fillRect(0, y, 512, 46);
    ctx.fillStyle = 'rgba(92, 65, 38, 0.16)';
    for (let g = 0; g < 22; g++) {
      ctx.fillRect(0, y + Math.random() * 45, 512, 1.2);
    }
    ctx.fillStyle = 'rgba(65, 45, 25, 0.32)';
    ctx.fillRect(0, y + 46, 512, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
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
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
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

  return {
    ivoryWall: new THREE.MeshStandardMaterial({
      color: 0xece6dc,
      roughness: 0.48,
      metalness: 0.06,
      envMapIntensity: 0.9,
    }),
    ivorySmooth: new THREE.MeshStandardMaterial({
      color: 0xf4efe7,
      roughness: 0.24,
      metalness: 0.1,
      envMapIntensity: 1.1,
    }),
    concrete: new THREE.MeshStandardMaterial({
      color: 0xd0cac0,
      roughness: 0.72,
      metalness: 0.04,
      envMapIntensity: 0.7,
    }),
    steelBeam: new THREE.MeshStandardMaterial({
      color: 0xd9dde2,
      roughness: 0.3,
      metalness: 0.82,
      envMapIntensity: 1.25,
    }),
    champagneGold: new THREE.MeshStandardMaterial({
      color: 0xcfb88c,
      roughness: 0.24,
      metalness: 0.88,
      envMapIntensity: 1.4,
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
      color: 0x353f4f,
      roughness: 0.3,
      metalness: 0.84,
      envMapIntensity: 1.25,
    }),
    darkMetal: new THREE.MeshStandardMaterial({
      color: 0x181f2b,
      roughness: 0.28,
      metalness: 0.86,
      envMapIntensity: 1.2,
    }),
    walnutWood: new THREE.MeshStandardMaterial({
      color: 0x452b1c,
      roughness: 0.48,
      metalness: 0.06,
    }),
    lightOak: new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.42,
      metalness: 0.05,
      envMapIntensity: 0.85,
    }),
    mainFloor: new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.18,
      metalness: 0.12,
      envMapIntensity: 1.15,
    }),
    techFloor: new THREE.MeshStandardMaterial({
      map: darkFloorTex,
      roughness: 0.2,
      metalness: 0.32,
      envMapIntensity: 1.2,
    }),
    marsSoil: new THREE.MeshStandardMaterial({
      map: marsTex,
      roughness: 0.94,
      metalness: 0.02,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xc9e4f2,
      transparent: true,
      opacity: 0.22,
      roughness: 0.05,
      metalness: 0.12,
      reflectivity: 0.9,
      envMapIntensity: 1.5,
      depthWrite: false,
    }),
    glassDark: new THREE.MeshPhysicalMaterial({
      color: 0x4b7f9e,
      transparent: true,
      opacity: 0.3,
      roughness: 0.06,
      metalness: 0.18,
      envMapIntensity: 1.4,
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
