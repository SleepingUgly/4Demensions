import * as THREE from 'three';
import {
  createSignTexture,
  createFormulaBoardTexture,
  createGoogleXLogoTexture,
  createGoogleGEmblemTexture,
} from '../materials.js';

export function buildFloor1(scene, mats) {
  const animators = [];
  const interactables = [];

  // =========================================================================
  // 0. OUTER CAMPUS SKY & BUILDING SHELL (100m x 90m, 20m tall)
  // =========================================================================
  const skyGeo = new THREE.SphereGeometry(240, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(0x5fa9e6) },
      horizonColor: { value: new THREE.Color(0xdfeffc) },
      bottomColor: { value: new THREE.Color(0x98c99a) },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 horizonColor;
      uniform vec3 bottomColor;
      varying vec3 vWorldPos;
      void main() {
        float h = normalize(vWorldPos).y;
        vec3 col = h > 0.0
          ? mix(horizonColor, topColor, pow(h, 0.55))
          : mix(horizonColor, bottomColor, clamp(-h * 3.0, 0.0, 1.0));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  // Main 1F polished grey architectural terrazzo floor slab
  const floor1 = new THREE.Mesh(new THREE.BoxGeometry(100, 0.4, 90), mats.mainFloor);
  floor1.position.set(0, -0.2, 0);
  floor1.receiveShadow = true;
  scene.add(floor1);

  // Authentic Real Google Lobby: Diagonal Herringbone Warm Light-Oak Parquet Floor Inset!
  const lobbyParquet = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), mats.herringboneOak);
  lobbyParquet.rotation.x = -Math.PI / 2;
  lobbyParquet.position.set(0, 0.015, 27.5);
  lobbyParquet.receiveShadow = true;
  scene.add(lobbyParquet);

  // Subtle brass transition trim framing the herringbone lobby parquet
  const trimN = new THREE.Mesh(new THREE.BoxGeometry(34.2, 0.03, 0.14), mats.champagneGold);
  trimN.position.set(0, 0.02, 10.5);
  const trimW = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 34.2), mats.champagneGold);
  trimW.position.set(-17, 0.02, 27.5);
  const trimE = trimW.clone();
  trimE.position.x = 17;
  scene.add(trimN, trimW, trimE);

  // =========================================================================
  // REAL GOOGLE ARCHITECTURAL LOBBY ELEMENTS (Matching Photo References!)
  // =========================================================================
  // 1. Stepped Dark Feature Ceiling Soffit with Warm Recessed Downlights + Cyan Cove Lighting (Z: 34..44)
  const soffit = new THREE.Mesh(new THREE.BoxGeometry(28, 0.65, 9.5), mats.darkMetal);
  soffit.position.set(0, 9.4, 39.2);
  const soffitCove = new THREE.Mesh(new THREE.BoxGeometry(28.2, 0.12, 9.7), mats.glowCyan);
  soffitCove.position.set(0, 9.05, 39.2);
  scene.add(soffit, soffitCove);
  for (let dx = -10; dx <= 10; dx += 4) {
    const downlight = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 16), mats.glowWarm);
    downlight.position.set(dx, 9.04, 39.2);
    scene.add(downlight);
  }

  // Continuous Recessed Linear LED Ceiling Strips along West & East Terrazzo Corridors
  [-17.5, 17.5].forEach((lx) => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 52), mats.glowWarm);
    strip.position.set(lx, 9.76, 12);
    scene.add(strip);
  });

  // 2. Iconic Real Google Tiered Wooden Planter Islands with 4-Color Google Accent Trim + Lush Foliage!
  const buildGooglePlanterIsland = (px, pz, rotY = 0) => {
    const island = new THREE.Group();
    const googleColors = [0x4285f4, 0xea4335, 0xfbbc05, 0x34a853];
    for (let tier = 0; tier < 4; tier++) {
      const w = 5.4 - tier * 0.45;
      const d = 2.4 - tier * 0.22;
      const woodTier = new THREE.Mesh(new THREE.BoxGeometry(w, 0.22, d), mats.lightOak);
      woodTier.position.y = 0.11 + tier * 0.26;
      woodTier.castShadow = true;
      woodTier.receiveShadow = true;
      const colorBand = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.04, 0.045, d + 0.04),
        new THREE.MeshStandardMaterial({ color: googleColors[tier], roughness: 0.35 })
      );
      colorBand.position.y = 0.24 + tier * 0.26;
      island.add(woodTier, colorBand);
    }
    // Lush layered indoor ferns & leafy foliage overflowing the top tier
    const fernMatA = new THREE.MeshStandardMaterial({ color: 0x3b7a3e, roughness: 0.75 });
    const fernMatB = new THREE.MeshStandardMaterial({ color: 0x529947, roughness: 0.72 });
    for (let f = -1.6; f <= 1.6; f += 0.64) {
      const bush = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.45 + (Math.abs(f) < 0.8 ? 0.18 : 0), 1),
        Math.round(f * 10) % 2 === 0 ? fernMatA : fernMatB
      );
      bush.scale.set(1.15, 0.85, 1.0);
      bush.position.set(f, 1.32, (Math.sin(f * 3) * 0.18));
      bush.castShadow = true;
      island.add(bush);
    }
    island.position.set(px, 0, pz);
    island.rotation.y = rotY;
    scene.add(island);
  };
  buildGooglePlanterIsland(-7.5, 31.5, 0.18);
  buildGooglePlanterIsland(7.5, 31.5, -0.18);

  // 3. Real Google Taiwan Vertical Natural-Oak Wood-Slat Architectural Meeting Pod with 4-Color "G" Logo!
  const woodPod = new THREE.Group();
  woodPod.position.set(-14.2, 0, 38.5);
  const podBody = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.6, 6.2), mats.woodSlats);
  podBody.position.y = 1.8;
  podBody.castShadow = true;
  podBody.receiveShadow = true;
  const podRoofTrim = new THREE.Mesh(new THREE.BoxGeometry(5.75, 0.16, 6.35), mats.lightOak);
  podRoofTrim.position.y = 3.68;
  const podGlassDoor = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.8, 2.4), mats.glassDark);
  podGlassDoor.position.set(2.82, 1.4, 0);
  const podDoorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.86, 2.52), mats.darkMetal);
  podDoorFrame.position.set(2.8, 1.43, 0);
  // Large 4-color Google "G" emblem mounted right onto the vertical wood slats (exact photo match!)
  const gEmblemTex = createGoogleGEmblemTexture();
  const gEmblem = new THREE.Mesh(
    new THREE.PlaneGeometry(2.3, 2.3),
    new THREE.MeshStandardMaterial({ map: gEmblemTex, transparent: true, roughness: 0.35 })
  );
  gEmblem.position.set(0, 1.9, -3.14);
  gEmblem.rotation.y = Math.PI;
  woodPod.add(podBody, podRoofTrim, podDoorFrame, podGlassDoor, gEmblem);
  scene.add(woodPod);

  // 4. Real Google Collaborative Lounge (Deep Cobalt-Blue Modular Sofas + Round Oak Cafe Tables, East Atrium Z: 16..24)
  const lounge = new THREE.Group();
  lounge.position.set(13.2, 0, 20);
  // Cobalt-blue modular L-sofa
  const sofaSeat1 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.45, 1.05), mats.cobaltFabric);
  sofaSeat1.position.set(0, 0.25, -2.2);
  const sofaBack1 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.72, 0.26), mats.cobaltFabric);
  sofaBack1.position.set(0, 0.65, -2.62);
  const sofaSeat2 = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.45, 3.6), mats.cobaltFabric);
  sofaSeat2.position.set(1.4, 0.25, -0.2);
  const sofaBack2 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.72, 3.6), mats.cobaltFabric);
  sofaBack2.position.set(1.82, 0.65, -0.2);
  // Round light-oak collaborative cafe tables
  [-0.8, 0.4].forEach((tz, idx) => {
    const tTop = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.08, 24), mats.lightOak);
    tTop.position.set(-0.6 + idx * 0.3, 0.72, tz);
    const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.25, 0.72, 12), mats.darkMetal);
    tLeg.position.set(-0.6 + idx * 0.3, 0.36, tz);
    lounge.add(tTop, tLeg);
  });
  // Suspended acoustic ceiling cloud + warm pendant light over lounge
  const acousticCloud = new THREE.Mesh(
    new THREE.CylinderGeometry(2.2, 2.2, 0.14, 24),
    new THREE.MeshStandardMaterial({ color: 0x7cb855, roughness: 0.85 })
  );
  acousticCloud.position.set(0.2, 6.2, -0.8);
  lounge.add(sofaSeat1, sofaBack1, sofaSeat2, sofaBack2, acousticCloud);
  scene.add(lounge);

  // Realistic Landscaped Google Campus Exterior Plaza + Lush Trees + Distant Tech Campus Skyline
  const grass = new THREE.Mesh(
    new THREE.PlaneGeometry(380, 380),
    new THREE.MeshStandardMaterial({ color: 0x5c8d56, roughness: 0.92 })
  );
  grass.rotation.x = -Math.PI / 2;
  grass.position.y = -0.45;
  scene.add(grass);

  // Stone exterior campus plaza paving surrounding the building
  const extPlaza = new THREE.Mesh(
    new THREE.PlaneGeometry(148, 138),
    new THREE.MeshStandardMaterial({ color: 0xbec3c8, roughness: 0.78 })
  );
  extPlaza.rotation.x = -Math.PI / 2;
  extPlaza.position.set(0, -0.41, 4);
  scene.add(extPlaza);

  // Exterior manicured campus trees & distant neighboring glass office silhouettes visible through curtain walls
  const extFoliageMat = new THREE.MeshStandardMaterial({ color: 0x457343, roughness: 0.85 });
  const extBldgMat = new THREE.MeshStandardMaterial({ color: 0x6c87a3, roughness: 0.25, metalness: 0.65 });
  for (let i = 0; i < 24; i++) {
    const ang = (i / 24) * Math.PI * 2;
    const dist = 68 + (i % 3) * 14;
    const tx = Math.cos(ang) * dist;
    const tz = Math.sin(ang) * dist;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 5.5, 8), mats.walnutWood);
    trunk.position.set(tx, 2.4, tz);
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(3.2 + (i % 3) * 0.8, 1), extFoliageMat);
    crown.position.set(tx, 6.4, tz);
    scene.add(trunk, crown);
  }
  // Distant neighboring curved Google campus glass towers
  [
    [-110, 18, -85, 42, 36, 26],
    [115, 22, -75, 48, 44, 28],
    [95, 16, 95, 38, 32, 24],
    [-105, 20, 90, 44, 40, 26],
  ].forEach(([bx, by, bz, bw, bh, bd]) => {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), extBldgMat);
    tower.position.set(bx, by, bz);
    scene.add(tower);
  });

  // 270-degree Panoramic Glass Curtain Walls rising to soaring 34m Bay View height!
  const WALL_H = 34;
  const buildGlassWall = (w, h, x, y, z, rotY = 0) => {
    const g = new THREE.Group();
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mats.glass);
    g.add(pane);
    const mullions = Math.max(2, Math.floor(w / 5));
    for (let i = 0; i <= mullions; i++) {
      const mx = -w / 2 + (w / mullions) * i;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, h, 0.24), mats.titanium);
      post.position.set(mx, 0, 0);
      g.add(post);
    }
    // Horizontal structural transoms (1F->2F waistline at y=10, mid-clerestory at y=22, roof header at y=33.8)
    [-7, 5, 16.8].forEach((hy, idx) => {
      const beam = new THREE.Mesh(
        new THREE.BoxGeometry(w, idx === 0 ? 0.42 : 0.24, 0.34),
        idx === 0 ? mats.champagneGold : mats.steelBeam
      );
      beam.position.set(0, hy, 0);
      g.add(beam);
    });
    const waistGlow = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, 0.36), mats.glowWarm);
    waistGlow.position.set(0, -7.25, 0);
    g.add(waistGlow);

    g.position.set(x, y, z);
    g.rotation.y = rotY;
    scene.add(g);
  };

  // South front wall (split for grand sliding entrance at X: -5..5, Z: 45)
  buildGlassWall(45, WALL_H, -27.5, WALL_H / 2, 45, 0);
  buildGlassWall(45, WALL_H, 27.5, WALL_H / 2, 45, 0);
  // Glass above entrance door up to 34m
  const topEntrance = new THREE.Mesh(new THREE.PlaneGeometry(10, WALL_H - 6), mats.glass);
  topEntrance.position.set(0, 6 + (WALL_H - 6) / 2, 45);
  scene.add(topEntrance);

  // West, East, North panoramic curtain walls
  buildGlassWall(90, WALL_H, -50, WALL_H / 2, 0, Math.PI / 2);
  buildGlassWall(90, WALL_H, 50, WALL_H / 2, 0, -Math.PI / 2);
  buildGlassWall(100, WALL_H, 0, WALL_H / 2, -45, 0);

  // Monumental Google Bay View Cruciform Structural Steel Columns supporting the 34m canopy!
  const buildCruciformColumn = (cx, cz) => {
    const col = new THREE.Group();
    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(1.5, WALL_H + 1, 0.42), mats.steelBeam);
    const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.42, WALL_H + 1, 1.5), mats.steelBeam);
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.45, 0.6, 16), mats.concrete);
    plinth.position.y = -WALL_H / 2 + 0.3;
    const goldBand = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.25, 1.58), mats.champagneGold);
    goldBand.position.y = -WALL_H / 2 + 10;
    col.add(blade1, blade2, plinth, goldBand);
    col.position.set(cx, WALL_H / 2, cz);
    scene.add(col);
  };
  [
    [-49, 44], [49, 44], [-49, -44], [49, -44],
    [-16, 36], [16, 36], [-16, 8], [16, 8],
    [-16, -12], [16, -12],
  ].forEach(([cx, cz]) => buildCruciformColumn(cx, cz));

  // Architectural Indoor Courtyard Trees (Travertine Planters + Olive/Ficus Trees like real Google Bay View!)
  const addIndoorTree = (tx, tz) => {
    const tGroup = new THREE.Group();
    const planter = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.15, 0.85, 20), mats.concrete);
    planter.position.y = 0.425;
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.22, 0.1, 20), mats.walnutWood);
    soil.position.y = 0.84;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 3.6, 10), mats.walnutWood);
    trunk.position.y = 2.5;
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x4f7a49, roughness: 0.78 });
    tGroup.add(planter, soil, trunk);
    [
      [0, 4.7, 0, 1.45],
      [0.85, 4.1, 0.55, 1.05],
      [-0.8, 4.2, -0.45, 1.1],
      [0.35, 5.2, -0.5, 0.95],
    ].forEach(([lx, ly, lz, r]) => {
      const canopy = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), leafMat);
      canopy.position.set(lx, ly, lz);
      canopy.castShadow = true;
      tGroup.add(canopy);
    });
    tGroup.position.set(tx, 0, tz);
    scene.add(tGroup);
  };
  addIndoorTree(-11.5, 36);
  addIndoorTree(11.5, 36);
  addIndoorTree(-11.5, 14);
  addIndoorTree(11.5, 14);

  // =========================================================================
  // 1. GRAND ENTRANCE (Z = 44.8) — SLIDING GLASS DOORS + PLAQUES + STATUS BOARD
  // =========================================================================
  const doorFrame = new THREE.Group();
  const leftDoor = new THREE.Mesh(new THREE.BoxGeometry(4.6, 5.4, 0.12), mats.glassDark);
  leftDoor.position.set(-2.35, 2.7, 44.8);
  const rightDoor = new THREE.Mesh(new THREE.BoxGeometry(4.6, 5.4, 0.12), mats.glassDark);
  rightDoor.position.set(2.35, 2.7, 44.8);
  doorFrame.add(leftDoor, rightDoor);

  // Door header sign: 4-color Google + X combined logo
  const doorSignTex = createGoogleXLogoTexture({
    bg: '#161c28',
    borderColor: '#d4c098',
    subtitle: '雙予宙登月研究總部 · MOONSHOT RESEARCH CAMPUS',
  });
  const doorHeader = new THREE.Mesh(
    new THREE.BoxGeometry(11.4, 1.8, 0.35),
    new THREE.MeshStandardMaterial({ map: doorSignTex, roughness: 0.22 })
  );
  doorHeader.position.set(0, 6.4, 44.6);
  doorFrame.add(doorHeader);

  // Prominent Grand Atrium Banner directly facing the player upon entry (mounted at 2F bridge edge Z = 10.2)
  const atriumBannerTex = createGoogleXLogoTexture({
    bg: '#f5efe6',
    borderColor: '#d4c098',
    subtitle: '雙予宙實驗室 · GOOGLE X MOONSHOT FACTORY',
  });
  const atriumBanner = new THREE.Mesh(
    new THREE.BoxGeometry(11.6, 2.3, 0.26),
    new THREE.MeshStandardMaterial({
      map: atriumBannerTex,
      roughness: 0.25,
      emissive: 0x22201c,
      emissiveIntensity: 0.22,
    })
  );
  atriumBanner.position.set(0, 8.7, 10.3);
  scene.add(atriumBanner);

  // Subtle scanning laser line at doorway
  const scanBeam = new THREE.Mesh(
    new THREE.BoxGeometry(9.6, 0.03, 0.03),
    new THREE.MeshBasicMaterial({ color: 0x7ce6ff, transparent: true, opacity: 0.55 })
  );
  scanBeam.position.set(0, 0.3, 44.6);
  doorFrame.add(scanBeam);
  scene.add(doorFrame);

  // Animate sliding door when player approaches Z > 40
  animators.push((t, dt, playerPos) => {
    const nearDoor = Math.abs(playerPos.x) < 6 && playerPos.z > 40 && playerPos.y < 3;
    const targetOffset = nearDoor ? 4.3 : 2.35;
    leftDoor.position.x += (-targetOffset - leftDoor.position.x) * Math.min(1, dt * 5);
    rightDoor.position.x += (targetOffset - rightDoor.position.x) * Math.min(1, dt * 5);
    scanBeam.position.y = nearDoor ? 0.4 + ((t * 2.4) % 4.6) : 0.15;
    scanBeam.visible = nearDoor;
  });

  // Commemorative Plaque: 雙予宙實驗室 · Est. 2026 (Brushed Champagne Gold)
  const plaqueTex = createSignTexture({
    width: 768,
    height: 320,
    bg: '#d4c098',
    borderColor: '#8f774d',
    title: '雙予宙 × GOOGLE X',
    subtitle: '雙予宙實驗室 · Est. 2026',
    titleColor: '#221c12',
    subtitleColor: '#3d301d',
    fontSize: 54,
    subFontSize: 34,
  });
  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 1.2, 0.12),
    new THREE.MeshStandardMaterial({ map: plaqueTex, metalness: 0.65, roughness: 0.28 })
  );
  plaque.position.set(7.6, 2.2, 44.4);
  scene.add(plaque);

  // Transparent Vertical "登月動態" Status Board (Left of entrance)
  const boardTex = createFormulaBoardTexture(
    '🚀 登月總部即時動態 · LIVE CAMPUS STATUS',
    [
      '● 值班研究員：雙宇宙 / Grok / Julian Vance',
      '★ 特邀客座：尼古拉·特斯拉 (2F 東南高壓工坊)',
      '● 虛擬外太空模擬室：開放中 (3 種星際模式)',
      '● 火星生活模擬室：O₂ 21.0% · 水耕系統正常',
      '● Quantum AI 稀釋製冷機：15 mK 穩定運行',
    ],
    '#6ef0c8'
  );
  const statusBoard = new THREE.Mesh(
    new THREE.BoxGeometry(4.6, 2.6, 0.12),
    new THREE.MeshStandardMaterial({
      map: boardTex,
      emissive: 0x1a3344,
      emissiveIntensity: 0.45,
      roughness: 0.15,
    })
  );
  statusBoard.position.set(-8.6, 2.2, 41.5);
  statusBoard.rotation.y = 0.28;
  scene.add(statusBoard);

  // Entrance bridge interactable
  interactables.push({
    id: 'ai-studio-door',
    position: new THREE.Vector3(0, 1.5, 42.5),
    radius: 4.0,
    prompt: '開啟「AI Studio 室外園區」對接介面',
    onInteract: (ctx) => ctx.openBridgeModal(),
  });

  // =========================================================================
  // 2. CENTRAL MOONSHOT ATRIUM — HOLOGRAPHIC EARTH-MOON-MARS ORRERY (X:0, Z:22)
  // =========================================================================
  const orreryGroup = new THREE.Group();
  orreryGroup.position.set(0, 0, 22);

  // Circular ivory & gold pedestal
  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.4, 0.5, 40), mats.ivorySmooth);
  base1.position.y = 0.25;
  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(5.0, 0.1, 12, 48), mats.champagneGold);
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = 0.52;
  const holoPad = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 3.8, 0.08, 36), mats.glowCyan);
  holoPad.position.y = 0.54;
  orreryGroup.add(base1, baseRing, holoPad);

  // Holographic Earth
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(1.75, 32, 24),
    new THREE.MeshStandardMaterial({
      color: 0x3b9eff,
      emissive: 0x1653a8,
      emissiveIntensity: 0.75,
      wireframe: false,
      roughness: 0.25,
    })
  );
  earth.position.y = 3.8;
  const earthWire = new THREE.Mesh(
    new THREE.SphereGeometry(1.82, 20, 14),
    new THREE.MeshBasicMaterial({ color: 0x7ce6ff, wireframe: true, transparent: true, opacity: 0.28 })
  );
  earthWire.position.y = 3.8;
  orreryGroup.add(earth, earthWire);

  // Orbit rings + Moon & Mars satellites
  const orbitRing1 = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.03, 8, 64), mats.glowCyan);
  orbitRing1.rotation.x = Math.PI / 2.2;
  orbitRing1.position.y = 3.8;
  const orbitRing2 = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.035, 8, 64), mats.champagneGold);
  orbitRing2.rotation.x = Math.PI / 1.85;
  orbitRing2.position.y = 3.8;
  orreryGroup.add(orbitRing1, orbitRing2);

  const moonPivot = new THREE.Group();
  moonPivot.position.y = 3.8;
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 20, 16),
    new THREE.MeshStandardMaterial({ color: 0xeee9dd, emissive: 0x999284, emissiveIntensity: 0.45 })
  );
  moon.position.set(3.2, 0.3, 0);
  moonPivot.add(moon);
  orreryGroup.add(moonPivot);

  const marsPivot = new THREE.Group();
  marsPivot.position.y = 3.8;
  const miniMars = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 20, 16),
    new THREE.MeshStandardMaterial({ color: 0xe66a3c, emissive: 0x8c2e12, emissiveIntensity: 0.55 })
  );
  miniMars.position.set(-4.4, -0.35, 0);
  marsPivot.add(miniMars);
  orreryGroup.add(marsPivot);

  scene.add(orreryGroup);

  animators.push((t) => {
    earth.rotation.y = t * 0.28;
    earthWire.rotation.y = -t * 0.16;
    moonPivot.rotation.y = t * 0.72;
    marsPivot.rotation.y = -t * 0.42;
    earth.position.y = 3.8 + Math.sin(t * 1.4) * 0.15;
    earthWire.position.y = earth.position.y;
  });

  // =========================================================================
  // 3. X COFFEE & GOOGLE MICROKITCHEN (X: 11..19, Z: 24..39)
  // =========================================================================
  const cafeGroup = new THREE.Group();
  cafeGroup.position.set(14.5, 0, 32);

  // Light oak counter
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.15, 8.5), mats.lightOak);
  counter.position.set(0, 0.575, 0);
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.12, 8.8), mats.ivorySmooth);
  counterTop.position.set(0, 1.18, 0);
  cafeGroup.add(counter, counterTop);

  // Espresso machine & pastry display
  const espresso = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.85, 1.5), mats.titanium);
  espresso.position.set(0.1, 1.65, -1.6);
  const pastryCase = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.75, 2.2), mats.glass);
  pastryCase.position.set(0.1, 1.6, 1.8);
  cafeGroup.add(espresso, pastryCase);

  // Overhead X Coffee sign
  const coffeeSignTex = createSignTexture({
    width: 640,
    height: 180,
    bg: '#2b231d',
    borderColor: '#d4c098',
    title: '☕ X COFFEE · MICROKITCHEN',
    subtitle: '研究員無限供應 · 登月特調拿鐵',
    titleColor: '#f5efe6',
    subtitleColor: '#ebd7ad',
    fontSize: 38,
    subFontSize: 24,
  });
  const coffeeSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.25, 1.1, 4.4),
    new THREE.MeshStandardMaterial({ map: coffeeSignTex })
  );
  coffeeSign.position.set(0, 3.8, 0);
  cafeGroup.add(coffeeSign);

  // Hovering X Coffee Delivery Drone
  const drone = new THREE.Group();
  const droneBody = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.35, 0.18, 16), mats.ivorySmooth);
  const coffeeBox = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.38), mats.champagneGold);
  coffeeBox.position.y = -0.28;
  drone.add(droneBody, coffeeBox);
  [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].forEach(([rx, rz]) => {
    const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 12), mats.glowMint);
    rotor.position.set(rx, 0.12, rz);
    drone.add(rotor);
  });
  drone.position.set(-2.5, 2.9, -2.5);
  cafeGroup.add(drone);
  scene.add(cafeGroup);

  animators.push((t) => {
    drone.position.y = 2.85 + Math.sin(t * 2.5) * 0.22;
    drone.rotation.y = t * 0.6;
  });

  interactables.push({
    id: 'x-coffee',
    position: new THREE.Vector3(12.2, 1.2, 32),
    radius: 3.2,
    prompt: '在 X Coffee 領取一杯「登月冰拿鐵」',
    onInteract: (ctx) => {
      ctx.showToast('☕ 已領取「雙予宙登月特調拿鐵」！研究靈感 +100%');
    },
  });

  // =========================================================================
  // 4. FUTURISTIC PANORAMIC GLASS ELEVATOR (Center-North Atrium, X: 0, Z: 6)
  // =========================================================================
  const elevGroup = new THREE.Group();
  elevGroup.position.set(0, 0, 6);

  // Cylindrical panoramic glass shaft spanning 1F -> 2F -> 34m Soaring Roof!
  const elevShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(2.8, 2.8, 34, 28, 1, true),
    mats.glass
  );
  elevShaft.position.y = 17;
  elevGroup.add(elevShaft);

  // Vertical champagne-gold guide rails & glowing cyan light strips
  [-2.65, 2.65].forEach((rx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 34, 0.22), mats.champagneGold);
    rail.position.set(rx, 17, 0);
    const glowStrip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 33.6, 0.08), mats.glowCyan);
    glowStrip.position.set(rx * 0.94, 17, 0);
    elevGroup.add(rail, glowStrip);
  });

  // Floor rings at 1F (y=0.06), 2F (y=10.06), 22m, and Soaring Roof Anchor (y=33.6)
  [0.06, 10.06, 22, 33.6].forEach((ry) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.82, 0.12, 12, 36), mats.champagneGold);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = ry;
    elevGroup.add(ring);
  });

  // Animated Moving Elevator Capsule
  const elevCar = new THREE.Group();
  elevCar.position.y = 0;
  const carFloor = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.55, 0.26, 28), mats.ivorySmooth);
  carFloor.position.y = 0.13;
  const carRim = new THREE.Mesh(new THREE.TorusGeometry(2.48, 0.07, 10, 32), mats.glowCyan);
  carRim.rotation.x = Math.PI / 2;
  carRim.position.y = 0.27;
  const carCeiling = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.45, 0.18, 28), mats.champagneGold);
  carCeiling.position.y = 3.2;
  const carHalo = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.06, 10, 32), mats.glowWarm);
  carHalo.rotation.x = Math.PI / 2;
  carHalo.position.y = 3.08;
  elevCar.add(carFloor, carRim, carCeiling, carHalo);
  elevGroup.add(elevCar);

  // Clear 1F & 2F Elevator Signage
  const elevSignTex = createSignTexture({
    width: 640,
    height: 160,
    bg: '#141b2b',
    borderColor: '#6ef0c8',
    title: '🛗 全景觀光電梯 · ELEVATOR',
    subtitle: '1F 登月大廳 ⇄ 2F 研究員專屬層 (按 E 搭乘)',
    titleColor: '#f5efe6',
    subtitleColor: '#6ef0c8',
    fontSize: 36,
    subFontSize: 22,
  });
  const elevSign1F = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 1.0, 0.16),
    new THREE.MeshStandardMaterial({ map: elevSignTex })
  );
  elevSign1F.position.set(0, 3.9, 2.9);
  const elevSign2F = elevSign1F.clone();
  elevSign2F.position.set(0, 13.9, 2.9);
  elevGroup.add(elevSign1F, elevSign2F);

  scene.add(elevGroup);

  // Keep elevator car synchronized smoothly with player when riding, or track player floor
  animators.push((t, dt, playerPos) => {
    const targetY = playerPos.y >= 5 ? 10 : 0;
    const isRiding = Math.hypot(playerPos.x, playerPos.z - 6) < 2.6;
    if (isRiding) {
      elevCar.position.y = playerPos.y;
    } else {
      elevCar.position.y += (targetY - elevCar.position.y) * Math.min(1, dt * 3.5);
    }
  });

  interactables.push({
    id: 'elevator-1f',
    position: new THREE.Vector3(0, 1.2, 8.8),
    radius: 3.4,
    prompt: '搭乘全景觀光電梯前往 2F 研究員專屬層',
    onInteract: (ctx) => ctx.rideElevator(2),
  });

  // =========================================================================
  // 5. VIRTUAL OUTER SPACE SIMULATION CHAMBER (West Wing, X: -49..-20, Z: -10..36)
  // =========================================================================
  const spaceGroup = new THREE.Group();
  const spaceCenter = new THREE.Vector3(-34.5, 0, 13);

  // Partition walls with wide illuminated airlock doorway at X=-20, Z=13
  const buildWall = (w, h, d, x, y, z, mat = mats.ivoryWall) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    scene.add(m);
  };
  buildWall(0.6, 10, 18, -20, 5, 27, mats.darkMetal);
  buildWall(0.6, 10, 18, -20, 5, -1, mats.darkMetal);
  buildWall(0.6, 4.2, 10, -20, 7.9, 13, mats.darkMetal);
  buildWall(29, 10, 0.6, -34.5, 5, -10, mats.darkMetal);
  buildWall(29, 10, 0.6, -34.5, 5, 36, mats.darkMetal);

  // Doorway header sign
  const spaceSignTex = createSignTexture({
    title: '🌌 虛擬外太空模擬室',
    subtitle: 'VIRTUAL OUTER SPACE SIMULATION CHAMBER',
    bg: '#090d1a',
    borderColor: '#6ec8ff',
    titleColor: '#e8f4ff',
    subtitleColor: '#6ec8ff',
    fontSize: 52,
    subFontSize: 24,
  });
  const spaceSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 1.4, 7.4),
    new THREE.MeshStandardMaterial({ map: spaceSignTex })
  );
  spaceSign.position.set(-19.6, 6.9, 13);
  scene.add(spaceSign);

  // Dark cosmic interior dome (enclosing the simulation room)
  const spaceDomeMat = new THREE.MeshBasicMaterial({
    color: 0x050918,
    side: THREE.BackSide,
  });
  const spaceDome = new THREE.Mesh(new THREE.BoxGeometry(28.2, 9.6, 45.2), spaceDomeMat);
  spaceDome.position.set(-34.5, 4.9, 13);
  spaceGroup.add(spaceDome);

  // 2,400 twinkling stars inside the chamber
  const starCount = 2400;
  const starPositions = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    starPositions[i * 3] = -48 + Math.random() * 27;
    starPositions[i * 3 + 1] = 0.6 + Math.random() * 8.8;
    starPositions[i * 3 + 2] = -9 + Math.random() * 44;
    const c = new THREE.Color().setHSL(0.55 + Math.random() * 0.25, 0.6, 0.75 + Math.random() * 0.25);
    starColors[i * 3] = c.r;
    starColors[i * 3 + 1] = c.g;
    starColors[i * 3 + 2] = c.b;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
  const starMat = new THREE.PointsMaterial({
    size: 0.16,
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
  });
  const starField = new THREE.Points(starGeo, starMat);
  spaceGroup.add(starField);

  // Suspended Glass Starship Bridge walkway
  const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(14, 0.18, 6), mats.glassDark);
  bridgeDeck.position.set(-31, 0.12, 13);
  const bridgeRim = new THREE.Mesh(new THREE.BoxGeometry(14.2, 0.08, 6.2), mats.glowCyan);
  bridgeRim.position.set(-31, 0.05, 13);
  spaceGroup.add(bridgeDeck, bridgeRim);

  // Giant Holographic Ringed Planet / Black Hole centerpiece
  const planetGroup = new THREE.Group();
  planetGroup.position.set(-39, 5.2, 13);
  const planetCoreMat = new THREE.MeshStandardMaterial({
    color: 0x5c7eff,
    emissive: 0x26399c,
    emissiveIntensity: 0.9,
    roughness: 0.35,
  });
  const planetCore = new THREE.Mesh(new THREE.SphereGeometry(2.6, 32, 24), planetCoreMat);
  const planetRingMat = new THREE.MeshBasicMaterial({
    color: 0x8be4ff,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.55,
  });
  const planetRing = new THREE.Mesh(new THREE.RingGeometry(3.4, 5.4, 48), planetRingMat);
  planetRing.rotation.x = Math.PI / 2.6;
  planetGroup.add(planetCore, planetRing);
  spaceGroup.add(planetGroup);

  // Zero-G floating luminous orbs
  const zeroGOrbs = [];
  for (let i = 0; i < 8; i++) {
    const orb = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.35, 1),
      i % 2 === 0 ? mats.glowViolet : mats.glowCyan
    );
    orb.position.set(-28 - Math.random() * 14, 2 + Math.random() * 5, 2 + Math.random() * 22);
    spaceGroup.add(orb);
    zeroGOrbs.push({ mesh: orb, baseY: orb.position.y, phase: i * 0.9 });
  }

  // Space Simulation Console
  const spaceConsole = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.15, 2.2), mats.titanium);
  spaceConsole.position.set(-26, 0.58, 13);
  const consoleTop = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.08, 1.9), mats.glowCyan);
  consoleTop.position.set(-26, 1.2, 13);
  spaceGroup.add(spaceConsole, consoleTop);

  // Space Simulation Mode State
  let spaceMode = 0; // 0: Deep Nebula, 1: Lunar Orbit, 2: Warp Jump
  const applySpaceMode = (mode) => {
    spaceMode = mode;
    if (mode === 0) {
      spaceDomeMat.color.setHex(0x050918);
      planetCoreMat.color.setHex(0x5c7eff);
      planetCoreMat.emissive.setHex(0x26399c);
      planetRingMat.color.setHex(0x8be4ff);
      planetRing.visible = true;
    } else if (mode === 1) {
      spaceDomeMat.color.setHex(0x02040a);
      planetCoreMat.color.setHex(0xdfd9cc);
      planetCoreMat.emissive.setHex(0x555248);
      planetRing.visible = false;
    } else {
      spaceDomeMat.color.setHex(0x130628);
      planetCoreMat.color.setHex(0x11051f);
      planetCoreMat.emissive.setHex(0xa84dff);
      planetRingMat.color.setHex(0xff8ce6);
      planetRing.visible = true;
    }
  };

  scene.add(spaceGroup);

  animators.push((t, dt) => {
    planetGroup.rotation.y = t * (spaceMode === 2 ? 1.5 : 0.25);
    zeroGOrbs.forEach((o) => {
      o.mesh.position.y = o.baseY + Math.sin(t * 1.3 + o.phase) * 0.45;
      o.mesh.rotation.x += dt * 0.5;
      o.mesh.rotation.y += dt * 0.7;
    });
    if (spaceMode === 2) {
      starField.position.z = ((t * 12) % 10) - 5;
    } else {
      starField.position.z = 0;
    }
  });

  interactables.push({
    id: 'space-sim-console',
    position: new THREE.Vector3(-26, 1.2, 13),
    radius: 3.4,
    prompt: '切換外太空模擬模式（深空星雲 / 月球軌道 / 超空間躍遷）',
    onInteract: (ctx) => {
      const next = (spaceMode + 1) % 3;
      applySpaceMode(next);
      const names = ['🌌 深空星雲模式 (Deep Nebula)', '🌕 月球軌道模式 (Lunar Orbit)', '⚡ 超空間躍遷模式 (Warp Jump)'];
      ctx.showToast(`已切換模擬環境：${names[next]}`);
    },
  });

  // =========================================================================
  // 6. MARS HABITAT SIMULATION CHAMBER (East Wing, X: 20..49, Z: -10..36)
  // =========================================================================
  const marsGroup = new THREE.Group();

  // Partition walls with Airlock doorway at X=20, Z=13
  buildWall(0.6, 10, 18, 20, 5, 27, mats.ivoryWall);
  buildWall(0.6, 10, 18, 20, 5, -1, mats.ivoryWall);
  buildWall(0.6, 4.2, 10, 20, 7.9, 13, mats.ivoryWall);
  buildWall(29, 10, 0.6, 34.5, 5, -10, mats.ivoryWall);
  buildWall(29, 10, 0.6, 34.5, 5, 36, mats.ivoryWall);

  // Airlock header sign
  const marsSignTex = createSignTexture({
    title: '🔴 火星生活模擬室',
    subtitle: 'MARS HABITAT & BIO-DOME SIMULATION',
    bg: '#2b120b',
    borderColor: '#ff7d47',
    titleColor: '#ffe7db',
    subtitleColor: '#ff9d73',
    fontSize: 52,
    subFontSize: 24,
  });
  const marsSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 1.4, 7.4),
    new THREE.MeshStandardMaterial({ map: marsSignTex })
  );
  marsSign.position.set(19.6, 6.9, 13);
  scene.add(marsSign);

  // Martian atmosphere ceiling canopy
  const marsSky = new THREE.Mesh(
    new THREE.BoxGeometry(28.2, 9.6, 45.2),
    new THREE.MeshBasicMaterial({ color: 0x3b1a10, side: THREE.BackSide })
  );
  marsSky.position.set(34.5, 4.9, 13);
  marsGroup.add(marsSky);

  // Martian rusty terrain floor
  const marsFloor = new THREE.Mesh(new THREE.PlaneGeometry(28, 44), mats.marsSoil);
  marsFloor.rotation.x = -Math.PI / 2;
  marsFloor.position.set(34.5, 0.04, 13);
  marsGroup.add(marsFloor);

  // Sculpted Martian rocks & dunes
  const rockCoords = [
    [26, 26, 2.2], [43, 28, 3.0], [45, 18, 2.5], [27, -2, 2.6], [42, -3, 3.2], [38, 29, 1.8],
  ];
  rockCoords.forEach(([rx, rz, scale]) => {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(scale * 0.65, 1), mats.marsSoil);
    rock.scale.set(1.4, 0.55, 1.1);
    rock.position.set(rx, scale * 0.25, rz);
    marsGroup.add(rock);
  });

  // Mars Bio-Dome Pressurized Hydroponic Greenhouse (Center-North of Mars room, X:35, Z:5)
  const bioDome = new THREE.Group();
  bioDome.position.set(35, 0, 5);
  const domeShell = new THREE.Mesh(
    new THREE.SphereGeometry(6.8, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    mats.glass
  );
  const domeWire = new THREE.Mesh(
    new THREE.SphereGeometry(6.85, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xf5efe6, wireframe: true, transparent: true, opacity: 0.45 })
  );
  const domeFloor = new THREE.Mesh(new THREE.CylinderGeometry(6.7, 6.7, 0.14, 24), mats.ivorySmooth);
  domeFloor.position.y = 0.08;
  bioDome.add(domeShell, domeWire, domeFloor);

  // Hydroponic vertical plant racks inside Bio-Dome
  const growLightMat = new THREE.MeshStandardMaterial({
    color: 0xffd0ff,
    emissive: 0xd46bff,
    emissiveIntensity: 1.5,
  });
  const plantMat = new THREE.MeshStandardMaterial({ color: 0x4ad66d, roughness: 0.6 });

  [-2.6, 2.6].forEach((px) => {
    const rack = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.2, 4.6), mats.ivoryWall);
    rack.position.set(px, 1.65, 0);
    bioDome.add(rack);
    for (let tier = 0; tier < 3; tier++) {
      const y = 0.75 + tier * 0.95;
      const lightBar = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 4.4), growLightMat);
      lightBar.position.set(px, y + 0.35, 0);
      bioDome.add(lightBar);
      for (let p = -1.6; p <= 1.6; p += 0.8) {
        const plant = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), plantMat);
        plant.scale.set(1.2, 0.7, 1.2);
        plant.position.set(px + (px < 0 ? 0.52 : -0.52), y, p);
        bioDome.add(plant);
      }
    }
  });
  marsGroup.add(bioDome);

  // Mars Rover (X: 35, Z: 22)
  const rover = new THREE.Group();
  rover.position.set(35, 0.6, 22);
  const roverBody = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.9, 1.6), mats.ivorySmooth);
  const solarPanel = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 2.2), mats.darkMetal);
  solarPanel.position.y = 0.5;
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.4, 8), mats.champagneGold);
  mast.position.set(-0.7, 1.1, 0);
  const camHead = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.32, 0.65), mats.ivorySmooth);
  camHead.position.set(-0.7, 1.85, 0);
  const camEye = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 12), mats.glowCyan);
  camEye.rotation.z = Math.PI / 2;
  camEye.position.set(-0.96, 1.85, 0);
  rover.add(roverBody, solarPanel, mast, camHead, camEye);
  [-0.95, 0, 0.95].forEach((wx) => {
    [-0.95, 0.95].forEach((wz) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.25, 14), mats.titanium);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, -0.25, wz);
      rover.add(wheel);
    });
  });
  marsGroup.add(rover);

  // Warm Martian point lights
  const marsLight = new THREE.PointLight(0xff844b, 38, 36);
  marsLight.position.set(34.5, 8.2, 16);
  marsGroup.add(marsLight);

  scene.add(marsGroup);

  animators.push((t) => {
    camHead.rotation.y = Math.sin(t * 0.9) * 0.8;
    camEye.position.x = -0.7 - Math.cos(camHead.rotation.y) * 0.26;
    camEye.position.z = Math.sin(camHead.rotation.y) * 0.26;
  });

  let marsBoost = false;
  interactables.push({
    id: 'mars-biodome',
    position: new THREE.Vector3(28, 1.2, 12),
    radius: 3.5,
    prompt: '檢測火星生態穹頂數據 / 切換水耕植物光譜',
    onInteract: (ctx) => {
      marsBoost = !marsBoost;
      growLightMat.emissive.setHex(marsBoost ? 0x6ef0c8 : 0xd46bff);
      ctx.showToast(
        marsBoost
          ? '🌿 火星水耕溫室：已切換「全光譜加速生長模式」· O₂ 產量 104%'
          : '🔴 火星生態報告：氣壓 101.2 kPa · 溫度 22.4°C · 探測車電力 98%'
      );
    },
  });

  // =========================================================================
  // 7. GOOGLE QUANTUM AI & DEEPMIND CORE (North Wing, X: -18..18, Z: -44..-12)
  // =========================================================================
  const quantumGroup = new THREE.Group();

  // Dark tech floor for Quantum Core
  const qFloor = new THREE.Mesh(new THREE.PlaneGeometry(36, 32), mats.techFloor);
  qFloor.rotation.x = -Math.PI / 2;
  qFloor.position.set(0, 0.03, -28);
  quantumGroup.add(qFloor);

  // Header sign
  const qSignTex = createSignTexture({
    title: '⚛️ GOOGLE QUANTUM AI · 量子計算核心',
    subtitle: 'DILUTION REFRIGERATOR ARRAY · 15 mK CRYOGENIC LAB',
    bg: '#0b1424',
    borderColor: '#f0c96e',
    titleColor: '#f5efe6',
    subtitleColor: '#f0c96e',
    fontSize: 44,
    subFontSize: 22,
  });
  const qSign = new THREE.Mesh(
    new THREE.BoxGeometry(10.5, 1.35, 0.3),
    new THREE.MeshStandardMaterial({ map: qSignTex })
  );
  qSign.position.set(0, 7.6, -12.2);
  quantumGroup.add(qSign);

  // 3 Iconic Golden Quantum Dilution Refrigerator Chandeliers!
  const chandeliers = [];
  [-9.5, 0, 9.5].forEach((qx, idx) => {
    const ch = new THREE.Group();
    ch.position.set(qx, 9.5, -28);

    // Glass containment cylinder
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 8.8, 24, 1, true), mats.glass);
    tube.position.y = -4.6;
    ch.add(tube);

    // Pedestal beneath
    const qBase = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 3.0, 0.4, 24), mats.titanium);
    qBase.position.y = -9.3;
    const qGlowRing = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.08, 10, 32), mats.glowCyan);
    qGlowRing.rotation.x = Math.PI / 2;
    qGlowRing.position.y = -9.05;
    ch.add(qBase, qGlowRing);

    // Tiered golden plates
    const radii = [1.8, 1.55, 1.3, 1.05, 0.78, 0.52];
    radii.forEach((r, i) => {
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.14, 24), mats.brightGold);
      plate.position.y = -1.2 - i * 1.1;
      ch.add(plate);
    });

    // Vertical copper coax rods
    for (let a = 0; a < 8; a++) {
      const ang = (a / 8) * Math.PI * 2;
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 6.2, 6), mats.copper);
      rod.position.set(Math.cos(ang) * 0.7, -4.3, Math.sin(ang) * 0.7);
      ch.add(rod);
    }

    // Glowing QPU chip core at the bottom
    const qpuCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), mats.glowCyan);
    qpuCore.position.y = -7.6;
    ch.add(qpuCore);

    quantumGroup.add(ch);
    chandeliers.push({ group: ch, core: qpuCore, phase: idx * 1.2 });
  });

  // Flanking TPU v6 Supercomputer Racks
  [-15.5, 15.5].forEach((rx) => {
    for (let rz = -38; rz <= -18; rz += 4) {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(1.8, 4.4, 2.4), mats.darkMetal);
      rack.position.set(rx, 2.2, rz);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(1.86, 3.6, 0.16), mats.glowMint);
      strip.position.set(rx, 2.2, rz);
      quantumGroup.add(rack, strip);
    }
  });

  const qLight = new THREE.PointLight(0x6ec8ff, 35, 34);
  qLight.position.set(0, 7.5, -28);
  quantumGroup.add(qLight);

  scene.add(quantumGroup);

  animators.push((t) => {
    chandeliers.forEach((c) => {
      c.core.rotation.y = t * 1.4 + c.phase;
      c.core.rotation.x = Math.sin(t + c.phase) * 0.4;
    });
  });

  interactables.push({
    id: 'quantum-core',
    position: new THREE.Vector3(0, 1.2, -21),
    radius: 3.6,
    prompt: '執行 Google Quantum AI 量子糾纏校準',
    onInteract: (ctx) => {
      ctx.showToast('⚛️ Willow-X 量子處理器校準完成：1,024 Qubits 邏輯錯誤率 < 10⁻⁹！');
    },
  });

  return { animators, interactables };
}
