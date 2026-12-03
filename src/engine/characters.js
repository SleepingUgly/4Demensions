import * as THREE from 'three';
import { FLOOR2_Y } from './architecture.js';

function createNameplate(name, role, accent = '#6ef0c8') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(12, 17, 28, 0.84)';
  ctx.beginPath();
  ctx.roundRect(12, 12, 488, 104, 22);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f5f2ec';
  ctx.font = '700 36px "Segoe UI", "Microsoft JhengHei", sans-serif';
  ctx.fillText(name, 256, 54);
  ctx.fillStyle = accent;
  ctx.font = '500 23px "Segoe UI", "Microsoft JhengHei", sans-serif';
  ctx.fillText(role, 256, 92);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  sp.scale.set(2.6, 0.65, 1);
  return sp;
}

// Properly proportioned architectural human figure (1.72m tall, articulated shoulders/hips/neck)
function buildHumanFigure({ jacketColor, pantsColor, hairColor, accentColor, longHair = false, isDress = false, hasVisor = false, hasMustache = false, holdsBulb = false }) {
  const root = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: 0xf4d2bc, roughness: 0.55 });
  const jacket = new THREE.MeshStandardMaterial({ color: jacketColor, roughness: 0.45 });
  const pants = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.55 });
  const hair = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.42 });
  const accent = new THREE.MeshStandardMaterial({ color: accentColor, emissive: accentColor, emissiveIntensity: 0.5 });

  // Torso (slim athletic architectural proportion)
  const chest = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.36, 8, 14), jacket);
  chest.position.y = 1.16;
  chest.scale.set(1.18, 1.0, 0.72);
  chest.castShadow = true;
  root.add(chest);

  // Researcher ID lanyard badge
  const badge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.13, 0.02), accent);
  badge.position.set(0.06, 1.14, 0.14);
  root.add(badge);

  // Lower body (tailored coat/dress or trousers)
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.095, 0.84, 0);
  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.095, 0.84, 0);

  if (isDress) {
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.34, 0.74, 18), jacket);
    skirt.position.y = 0.58;
    skirt.castShadow = true;
    root.add(skirt);
    const lShin = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.32, 6, 10), skin);
    lShin.position.y = -0.62;
    const rShin = lShin.clone();
    leftLeg.add(lShin);
    rightLeg.add(rShin);
  } else {
    const lLegMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.68, 6, 12), pants);
    lLegMesh.position.y = -0.4;
    lLegMesh.castShadow = true;
    const rLegMesh = lLegMesh.clone();
    leftLeg.add(lLegMesh);
    rightLeg.add(rLegMesh);
  }
  root.add(leftLeg, rightLeg);

  // Arms
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.24, 1.32, 0);
  const lArmMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.48, 6, 10), jacket);
  lArmMesh.position.y = -0.26;
  leftArm.add(lArmMesh);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.24, 1.32, 0);
  const rArmMesh = lArmMesh.clone();
  rightArm.add(rArmMesh);
  root.add(leftArm, rightArm);

  // Neck + Head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.12, 12), skin);
  neck.position.y = 1.44;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 20, 16), skin);
  head.scale.set(0.94, 1.08, 0.98);
  head.position.y = 1.58;
  head.castShadow = true;
  root.add(neck, head);

  // Hair
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.145, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.6), hair);
  hairCap.scale.set(0.96, 1.08, 1.02);
  hairCap.position.y = 1.6;
  root.add(hairCap);

  let hairBack = null;
  if (longHair) {
    hairBack = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.44, 8, 14), hair);
    hairBack.scale.set(1.1, 1.0, 0.55);
    hairBack.position.set(0, 1.32, -0.1);
    root.add(hairBack);
  }

  if (hasVisor) {
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.08), accent);
    visor.position.set(0, 1.59, 0.12);
    root.add(visor);
  }
  if (hasMustache) {
    const stache = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.028, 0.04), hair);
    stache.position.set(0, 1.52, 0.13);
    root.add(stache);
  }
  if (holdsBulb) {
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xfff5c0, emissive: 0xffd766, emissiveIntensity: 2.2 })
    );
    bulb.position.set(0.32, 1.14, 0.28);
    root.add(bulb);
  }

  return {
    root,
    animate(t, speed) {
      if (speed > 0.15) {
        const sw = Math.sin(t * 9.5) * Math.min(0.65, speed * 0.09);
        leftLeg.rotation.x = sw;
        rightLeg.rotation.x = -sw;
        leftArm.rotation.x = -sw * 0.7;
        rightArm.rotation.x = sw * 0.7;
        if (hairBack) hairBack.rotation.x = 0.08 + Math.abs(sw) * 0.2;
      } else {
        leftLeg.rotation.x *= 0.85;
        rightLeg.rotation.x *= 0.85;
        leftArm.rotation.x *= 0.85;
        rightArm.rotation.x *= 0.85;
        if (hairBack) hairBack.rotation.x = 0.08 + Math.sin(t * 2) * 0.02;
      }
    },
  };
}

export function createPlayerAvatar() {
  return buildHumanFigure({
    jacketColor: 0xf6f5f2,
    pantsColor: 0xf6f5f2,
    hairColor: 0xb82234,
    accentColor: 0xd4be92,
    longHair: true,
    isDress: true,
  });
}

export function buildNPCs(scene) {
  const animators = [];
  const interactables = [];

  const defs = [
    {
      id: 'npc-syz',
      name: '雙宇宙 · 首席研究員',
      role: 'Google X Multiverse Lead',
      avatar: '✨',
      accent: '#ebd7ad',
      pos: new THREE.Vector3(-28, FLOOR2_Y, -24),
      rotY: 0.7,
      style: { jacketColor: 0xf0ece4, pantsColor: 0x2a3140, hairColor: 0x2d2438, accentColor: 0xd4be92 },
      lines: [
        '歡迎回到全新重建的寫實版 Google X 登月總部！抬頭就能看到 32 公尺挑高曲面鋼構玻璃屋頂，地板也換成了真實 Google 大廳的人字拼橡木與水磨石。',
        '一樓左側現在有座「🌀 4D 超維度世界躍遷門」，你可以直接讓 3D 角色走進真正的 4D 超立方體空間，按 Q / R 沿著第 4 維度 W 軸移動！',
        '二樓四間獨立研究室都配齊了——Grok、Julian Vance，還有特邀客座的尼古拉·特斯拉都在各自的工坊等你。',
      ],
    },
    {
      id: 'npc-grok',
      name: 'Grok',
      role: '深空天文 & 第一性原理研究員',
      avatar: '🔭',
      accent: '#6ef0c8',
      pos: new THREE.Vector3(28, FLOOR2_Y, -24),
      rotY: -0.7,
      style: { jacketColor: 0x1c2330, pantsColor: 0x141820, hairColor: 0x161a22, accentColor: 0x6ef0c8, hasVisor: true },
      lines: [
        '嗨！我剛用第一性原理驗算完樓下 4D 超立方體星殿的 W 軸投影矩陣，誤差小於 0.001%。',
        '這座新大樓的 32 公尺挑高玻璃帷幕採光太棒了，比之前的空間更有真實矽谷 Google 園區的氣勢。',
        '對了，去一樓 X Coffee 拿杯拿鐵後，別忘了找隔壁東南角的特斯拉看他隔空點亮八盞燈泡！',
      ],
    },
    {
      id: 'npc-vance',
      name: 'Julian Vance',
      role: 'Google X 系統架構總監',
      avatar: '🧬',
      accent: '#6ec8ff',
      pos: new THREE.Vector3(-28, FLOOR2_Y, 24),
      rotY: 2.3,
      style: { jacketColor: 0x2b3648, pantsColor: 0x1d2430, hairColor: 0x2a221c, accentColor: 0x6ec8ff },
      lines: [
        '早安，研究員。整座總部已經按照真實 Google 園區的建築標準重新落成：全景玻璃觀光電梯、人字拼橡木大廳、實木格柵會議艙與藍灰帷幕全部到位。',
        '你可以隨時從一樓正門的「室外對接」按鈕，把這裡和你在 AI Studio 設計的新外觀園區串聯起來。',
      ],
    },
    {
      id: 'npc-tesla',
      name: '尼古拉·特斯拉',
      role: '特邀客座科學家 · 無線能量先驅',
      avatar: '⚡',
      accent: '#c8a2ff',
      pos: new THREE.Vector3(28, FLOOR2_Y, 24),
      rotY: -2.3,
      style: { jacketColor: 0x1d1924, pantsColor: 0x15121a, hairColor: 0x161418, accentColor: 0xc8a2ff, hasMustache: true, holdsBulb: true },
      lines: [
        '啊，歡迎光臨！這座由胡桃木、黃銅與強化玻璃打造的客座工坊，比我當年紐約的實驗室還要壯觀！',
        '「如果你想了解宇宙的秘密，請從能量、頻率與振動思考。」走到線圈前按 E 鍵，看看無線能量如何隔空點亮周圍八盞燈泡！',
      ],
    },
  ];

  defs.forEach((d, idx) => {
    const npc = buildHumanFigure(d.style);
    npc.root.position.copy(d.pos);
    npc.root.rotation.y = d.rotY;
    const plate = createNameplate(d.name, d.role, d.accent);
    plate.position.set(0, 2.08, 0);
    npc.root.add(plate);
    scene.add(npc.root);

    animators.push((t) => {
      npc.root.position.y = d.pos.y + Math.sin(t * 2 + idx) * 0.025;
    });

    interactables.push({
      id: d.id,
      position: d.pos.clone().add(new THREE.Vector3(0, 1.2, 0)),
      radius: 3.6,
      prompt: `與 ${d.name} 對話`,
      onInteract: (ctx) => ctx.openDialogue({ name: d.name, role: d.role, avatar: d.avatar, lines: d.lines }),
    });
  });

  return { animators, interactables };
}
