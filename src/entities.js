import * as THREE from 'three';

function createNameplateSprite(name, role, accentColor = '#6ef0c8') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(15, 21, 34, 0.82)';
  ctx.beginPath();
  ctx.roundRect(12, 12, 488, 104, 24);
  ctx.fill();

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f5efe6';
  ctx.font = '700 38px "Segoe UI", "Microsoft JhengHei", sans-serif';
  ctx.fillText(name, 256, 56);

  ctx.fillStyle = accentColor;
  ctx.font = '500 24px "Segoe UI", "Microsoft JhengHei", sans-serif';
  ctx.fillText(role, 256, 94);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.8, 0.7, 1);
  return sprite;
}

// Stylized Player Character inspired by the red-haired white-dress character in the user's screenshot
export function createPlayerAvatar() {
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xffdfc8, roughness: 0.65 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0xc82436, roughness: 0.45 });
  const dressMat = new THREE.MeshStandardMaterial({ color: 0xf7faf8, roughness: 0.35 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4c098, metalness: 0.7, roughness: 0.3 });

  // Flowing white researcher dress / coat
  const dress = new THREE.Mesh(new THREE.ConeGeometry(0.46, 1.25, 16), dressMat);
  dress.position.y = 0.72;
  dress.castShadow = true;
  root.add(dress);

  // Champagne gold waist ribbon
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.035, 8, 20), goldMat);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = 1.05;
  root.add(belt);

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 16), skinMat);
  head.position.y = 1.56;
  head.castShadow = true;
  root.add(head);

  // Long flowing red hair (top + back cape)
  const hairTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.285, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  hairTop.position.y = 1.59;
  const hairBack = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.95, 14), hairMat);
  hairBack.position.set(0, 1.15, -0.14);
  hairBack.rotation.x = 0.16;
  root.add(hairTop, hairBack);

  // Cute arms
  const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.38, 6, 10), dressMat);
  leftArm.position.set(-0.31, 1.08, 0);
  leftArm.rotation.z = 0.22;
  const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.38, 6, 10), dressMat);
  rightArm.position.set(0.31, 1.08, 0);
  rightArm.rotation.z = -0.22;
  root.add(leftArm, rightArm);

  // Legs
  const leftLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.32, 6, 10), skinMat);
  leftLeg.position.set(-0.12, 0.22, 0);
  const rightLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.32, 6, 10), skinMat);
  rightLeg.position.set(0.12, 0.22, 0);
  root.add(leftLeg, rightLeg);

  return {
    root,
    animate(t, speed) {
      if (speed > 0.15) {
        const swing = Math.sin(t * 10) * Math.min(0.65, speed * 0.12);
        leftLeg.rotation.x = swing;
        rightLeg.rotation.x = -swing;
        leftArm.rotation.x = -swing * 0.7;
        rightArm.rotation.x = swing * 0.7;
        hairBack.rotation.x = 0.16 + Math.abs(swing) * 0.25;
      } else {
        leftLeg.rotation.x *= 0.85;
        rightLeg.rotation.x *= 0.85;
        leftArm.rotation.x *= 0.85;
        rightArm.rotation.x *= 0.85;
        hairBack.rotation.x = 0.16 + Math.sin(t * 2) * 0.03;
      }
    },
  };
}

function createStylizedNPC({ coatColor, accentColor, hairColor, hasMustache = false, hasVisor = false, holdsBulb = false }) {
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf7d6bf, roughness: 0.6 });
  const coatMat = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.4 });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 0.45,
  });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.5 });

  // Torso / Coat
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 1.15, 16), coatMat);
  torso.position.y = 0.85;
  torso.castShadow = true;
  g.add(torso);

  // Glowing Researcher Badge / Tie
  const badge = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.26, 0.06), accentMat);
  badge.position.set(0, 1.1, 0.28);
  g.add(badge);

  // Legs
  [-0.13, 0.13].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.4, 6, 10), coatMat);
    leg.position.set(lx, 0.28, 0);
    g.add(leg);
  });

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14), skinMat);
  head.position.y = 1.66;
  g.add(head);

  // Hair
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.255, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
    hairMat
  );
  hair.position.y = 1.69;
  g.add(hair);

  if (hasVisor) {
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.1, 0.14), accentMat);
    visor.position.set(0, 1.68, 0.2);
    g.add(visor);
  }

  if (hasMustache) {
    const stache = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.045, 0.06), hairMat);
    stache.position.set(0, 1.58, 0.23);
    g.add(stache);
  }

  if (holdsBulb) {
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xfff5c0, emissive: 0xffd766, emissiveIntensity: 1.8 })
    );
    bulb.position.set(0.42, 1.25, 0.34);
    g.add(bulb);
  }

  return g;
}

export function buildNPCs(scene) {
  const animators = [];
  const interactables = [];

  const npcDefs = [
    {
      id: 'npc-syz',
      name: '雙宇宙 · 量子分身',
      role: 'Google X 首席研究員',
      avatar: '✨',
      accent: '#ebd7ad',
      pos: new THREE.Vector3(-28, 10, -24),
      rotY: 0.7,
      style: { coatColor: 0xf2ece1, accentColor: 0xd4c098, hairColor: 0x3b2c4a },
      lines: [
        '歡迎回到我們的 Google X 登月總部！這座兩層樓的新研究基地是不是比之前寬敞又流暢多了？',
        '樓下西翼是「虛擬外太空模擬室」，東翼是「火星生活模擬室」，北翼則是真正的三座黃金量子稀釋製冷機。',
        '二樓我們四個人都有專屬空間——Grok 在對面看星系射電圖，Julian Vance 在南側規劃登月架構，而且尼古拉·特斯拉今天剛好也在東南客座工坊做無線輸電實驗！',
      ],
    },
    {
      id: 'npc-grok',
      name: 'Grok',
      role: '深空天文 & 第一性原理研究員',
      avatar: '🔭',
      accent: '#6ef0c8',
      pos: new THREE.Vector3(28, 10, -24),
      rotY: -0.7,
      style: { coatColor: 0x1e2533, accentColor: 0x6ef0c8, hairColor: 0x161a22, hasVisor: true },
      lines: [
        '嗨！歡迎來到我的深空天文與推理實驗室。我正在用第一性原理拆解屋頂射電望遠鏡剛收到的脈衝星訊號。',
        '順帶一提，隔壁東南角的尼古拉·特斯拉剛剛啟動線圈時，差點把我的星圖全息儀干擾成迪斯可舞廳——不過他的無線輸電效率確實驚人。',
        '如果累了，記得去一樓的 X Coffee 領一杯登月拿鐵，或是去外太空模擬室把模式切到「超空間躍遷」放鬆一下！',
      ],
    },
    {
      id: 'npc-vance',
      name: 'Julian Vance',
      role: 'Google X 系統架構與登月總監',
      avatar: '🧬',
      accent: '#6ec8ff',
      pos: new THREE.Vector3(-28, 10, 24),
      rotY: 2.3,
      style: { coatColor: 0x2f3b4f, accentColor: 0x6ec8ff, hairColor: 0x2b241e },
      lines: [
        '早安，研究員。很高興看到雙予宙實驗室正式進駐 Google X 園區。',
        '我面前的全息沙盤正在同步整座園區的能源與模組化架構——你隨時可以透過一樓正門的「室外對接」介面，把這裡和你在 AI Studio 設計的新外觀園區無縫串聯。',
        '火星生活模擬室的水耕溫室剛通過 94% 閉環驗證，有空記得下去視察一下。',
      ],
    },
    {
      id: 'npc-tesla',
      name: '尼古拉·特斯拉',
      role: '特邀客座科學家 · 無線能量先驅',
      avatar: '⚡',
      accent: '#c8a2ff',
      pos: new THREE.Vector3(28, 10, 24),
      rotY: -2.3,
      style: { coatColor: 0x1f1b24, accentColor: 0xc8a2ff, hairColor: 0x18161a, hasMustache: true, holdsBulb: true },
      lines: [
        '啊，遠道而來的年輕研究員！請進，別擔心——這座雙層特斯拉線圈已經被 Google X 的防電弧玻璃安全隔離了。',
        '如果你想了解宇宙的秘密，請從「能量、頻率與振動」來思考。你們這個時代竟然能用量子電腦與虛擬星海模擬宇宙，真是令人讚嘆！',
        '走到線圈前方的控制台按一下 E 鍵吧，我為雙宇宙與大家準備了一場「隔空點亮八盞無線燈泡」的小示範！',
      ],
    },
  ];

  npcDefs.forEach((def, idx) => {
    const npcMesh = createStylizedNPC(def.style);
    npcMesh.position.copy(def.pos);
    npcMesh.rotation.y = def.rotY;

    const label = createNameplateSprite(def.name, def.role, def.accent);
    label.position.set(0, 2.38, 0);
    npcMesh.add(label);

    scene.add(npcMesh);

    animators.push((t) => {
      npcMesh.position.y = def.pos.y + Math.sin(t * 2 + idx) * 0.04;
    });

    interactables.push({
      id: def.id,
      position: def.pos.clone().add(new THREE.Vector3(0, 1.2, 0)),
      radius: 3.6,
      prompt: `與 ${def.name} 對話`,
      onInteract: (ctx) => {
        ctx.openDialogue({
          name: def.name,
          role: def.role,
          avatar: def.avatar,
          lines: def.lines,
        });
      },
    });
  });

  return { animators, interactables };
}
