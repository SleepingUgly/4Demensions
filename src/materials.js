import * as THREE from 'three';

// Helper to create crisp procedural canvas textures for signs, plaques, screens, and floor grids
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
  tex.anisotropy = 4;
  return tex;
}

// Iconic 4-color Google + Champagne Gold X combined logo texture for 3D signs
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

  // Draw 4-color "Google" + golden "X" centered on top row
  const letters = [
    { ch: 'G', color: '#4285F4' },
    { ch: 'o', color: '#EA4335' },
    { ch: 'o', color: '#FBBC05' },
    { ch: 'g', color: '#4285F4' },
    { ch: 'l', color: '#34A853' },
    { ch: 'e', color: '#EA4335' },
    { ch: ' ', color: '#ffffff' },
    { ch: 'X', color: '#ebd7ad' },
  ];

  ctx.font = '800 92px "Segoe UI", "Product Sans", Arial, sans-serif';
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
    ctx.fillStyle = '#6ef0c8';
    ctx.font = '600 30px "Segoe UI", "Microsoft JhengHei", sans-serif';
    ctx.fillText(subtitle, width / 2, height * 0.78);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createGridFloorTexture({
  baseColor = '#ede7dc',
  lineColor = '#d6ccbc',
  accentColor = '#d4c098',
  repeat = 16,
}) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle marble/terrazzo noise
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(180,165,145,0.09)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
  }

  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, 512, 512);
  ctx.beginPath();
  ctx.moveTo(256, 0); ctx.lineTo(256, 512);
  ctx.moveTo(0, 256); ctx.lineTo(512, 256);
  ctx.stroke();

  // Tiny gold corner accent
  ctx.fillStyle = accentColor;
  ctx.fillRect(252, 252, 8, 8);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createWoodTexture(repeatX = 6, repeatY = 6) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#d8be98';
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 64) {
    ctx.fillStyle = y % 128 === 0 ? '#d2b68c' : '#ddc4a0';
    ctx.fillRect(0, y, 512, 62);
    ctx.fillStyle = 'rgba(130, 95, 60, 0.14)';
    for (let g = 0; g < 16; g++) {
      ctx.fillRect(0, y + Math.random() * 60, 512, 1.5);
    }
    ctx.fillStyle = 'rgba(95, 70, 45, 0.28)';
    ctx.fillRect(0, y + 62, 512, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMarsSoilTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#9c4327');
  grad.addColorStop(0.5, '#b65432');
  grad.addColorStop(1, '#82351e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 2400; i++) {
    const r = 1 + Math.random() * 4;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(65,20,10,0.28)' : 'rgba(220,120,75,0.22)';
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

export function createFormulaBoardTexture(title, lines, accent = '#6ec8ff') {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0e1624';
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle grid
  ctx.strokeStyle = 'rgba(110, 200, 255, 0.1)';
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
  return tex;
}

export function createSharedMaterials() {
  const floorTex = createGridFloorTexture({ repeat: 24 });
  const darkFloorTex = createGridFloorTexture({
    baseColor: '#1a202e',
    lineColor: '#2a354d',
    accentColor: '#6ec8ff',
    repeat: 10,
  });
  const woodTex = createWoodTexture(8, 8);
  const marsTex = createMarsSoilTexture();

  return {
    ivoryWall: new THREE.MeshStandardMaterial({
      color: 0xf5efe6,
      roughness: 0.42,
      metalness: 0.06,
    }),
    ivorySmooth: new THREE.MeshStandardMaterial({
      color: 0xfaf6f0,
      roughness: 0.25,
      metalness: 0.08,
    }),
    champagneGold: new THREE.MeshStandardMaterial({
      color: 0xd4c098,
      roughness: 0.28,
      metalness: 0.78,
    }),
    brightGold: new THREE.MeshStandardMaterial({
      color: 0xf0c96e,
      roughness: 0.18,
      metalness: 0.92,
    }),
    copper: new THREE.MeshStandardMaterial({
      color: 0xc87442,
      roughness: 0.26,
      metalness: 0.85,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xc7a34b,
      roughness: 0.3,
      metalness: 0.82,
    }),
    titanium: new THREE.MeshStandardMaterial({
      color: 0x384152,
      roughness: 0.38,
      metalness: 0.72,
    }),
    darkMetal: new THREE.MeshStandardMaterial({
      color: 0x1b2230,
      roughness: 0.35,
      metalness: 0.75,
    }),
    walnutWood: new THREE.MeshStandardMaterial({
      color: 0x4b3121,
      roughness: 0.55,
      metalness: 0.05,
    }),
    lightOak: new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.52,
      metalness: 0.04,
    }),
    mainFloor: new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.26,
      metalness: 0.08,
    }),
    techFloor: new THREE.MeshStandardMaterial({
      map: darkFloorTex,
      roughness: 0.28,
      metalness: 0.25,
    }),
    marsSoil: new THREE.MeshStandardMaterial({
      map: marsTex,
      roughness: 0.92,
      metalness: 0.02,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xcfe9f5,
      transparent: true,
      opacity: 0.24,
      roughness: 0.08,
      metalness: 0.1,
      transmission: 0.25,
      depthWrite: false,
    }),
    glassDark: new THREE.MeshPhysicalMaterial({
      color: 0x5c94b8,
      transparent: true,
      opacity: 0.32,
      roughness: 0.1,
      metalness: 0.15,
      depthWrite: false,
    }),
    glowWarm: new THREE.MeshStandardMaterial({
      color: 0xfff3d6,
      emissive: 0xffdf9e,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    }),
    glowCyan: new THREE.MeshStandardMaterial({
      color: 0x9ae4ff,
      emissive: 0x3ec6ff,
      emissiveIntensity: 1.6,
      roughness: 0.2,
    }),
    glowMint: new THREE.MeshStandardMaterial({
      color: 0xa7ffdf,
      emissive: 0x3ff0b2,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    }),
    glowViolet: new THREE.MeshStandardMaterial({
      color: 0xd3b8ff,
      emissive: 0x9b6bff,
      emissiveIntensity: 1.6,
      roughness: 0.2,
    }),
    glowMars: new THREE.MeshStandardMaterial({
      color: 0xffb38a,
      emissive: 0xff6e38,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    }),
  };
}
