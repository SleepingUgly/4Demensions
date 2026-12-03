import * as THREE from 'three';
import { createSignTexture, createFormulaBoardTexture } from '../materials.js';

export function buildFloor2(scene, mats) {
  const animators = [];
  const interactables = [];
  const Y2 = 10;

  // =========================================================================
  // 0. 2F FLOOR SLABS (with Central Atrium Opening X: -12..12, Z: 10..34)
  // =========================================================================
  const addSlab = (w, d, x, z, mat = mats.mainFloor) => {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.36, d), mat);
    slab.position.set(x, Y2 - 0.18, z);
    slab.receiveShadow = true;
    scene.add(slab);
  };

  // West Wing (X: -50..-12, Z: -45..45)
  addSlab(38, 90, -31, 0);
  // East Wing (X: 12..50, Z: -45..45)
  addSlab(38, 90, 31, 0);
  // North Bridge (X: -12..12, Z: -45..10)
  addSlab(24, 55, 0, -17.5);
  // South Skybridge (X: -12..12, Z: 34..45)
  addSlab(24, 11, 0, 39.5);

  // Atrium Glass Guardrails around the central opening (X: -12..12, Z: 10..34)
  const addRailing = (w, d, x, z) => {
    const glass = new THREE.Mesh(new THREE.BoxGeometry(w, 1.15, d), mats.glass);
    glass.position.set(x, Y2 + 0.58, z);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.08, d + 0.04), mats.champagneGold);
    bar.position.set(x, Y2 + 1.18, z);
    scene.add(glass, bar);
  };
  addRailing(24, 0.1, 0, 10.1);
  addRailing(24, 0.1, 0, 33.9);
  addRailing(0.1, 24, -11.9, 22);
  addRailing(0.1, 24, 11.9, 22);

  // 2F Elevator Return Point
  interactables.push({
    id: 'elevator-2f',
    position: new THREE.Vector3(0, Y2 + 1.2, 8.8),
    radius: 3.4,
    prompt: '搭乘全景觀光電梯返回 1F 登月大廳',
    onInteract: (ctx) => ctx.rideElevator(1),
  });

  // =========================================================================
  // 1. SOARING 34m–42m GOOGLE BAY VIEW CATENARY STEEL CANOPY ROOF & SKYLIGHTS
  // =========================================================================
  // Inspired by BIG + Heatherwick Studio's Google Bay View Campus:
  // Sweeping inverted catenary vaulted roof shells, tubular steel diagrid trusses,
  // continuous clerestory daylight bands, and volumetric sunlight shafts!
  const ROOF_BASE = 34;

  // Build 3 dramatic vaulted Bay View Catenary Canopy Bays across X (-33, 0, +33)
  const buildCatenaryBay = (cx, cz, spanX, spanZ, archHeight) => {
    const geo = new THREE.PlaneGeometry(spanX, spanZ, 18, 18);
    geo.rotateX(Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i) / (spanX / 2);
      const vz = pos.getZ(i) / (spanZ / 2);
      // Graceful doubly-curved catenary/sail vault rising at center, dipping to columns
      const h = Math.cos(vx * Math.PI * 0.48) * Math.cos(vz * Math.PI * 0.48) * archHeight;
      pos.setY(i, h);
    }
    geo.computeVertexNormals();

    // Acoustic warm ivory underside canopy skin
    const skin = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        color: 0xede7dd,
        roughness: 0.62,
        metalness: 0.08,
        side: THREE.DoubleSide,
      })
    );
    skin.position.set(cx, ROOF_BASE, cz);
    scene.add(skin);

    // Tubular Steel Diagrid Space-Frame Truss underneath the canopy
    const truss = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({
        color: 0x8f98a6,
        wireframe: true,
        transparent: true,
        opacity: 0.55,
      })
    );
    truss.position.set(cx, ROOF_BASE - 0.22, cz);
    scene.add(truss);
  };

  // West & East soaring catenary wings + North Quantum wing
  buildCatenaryBay(-33, 0, 34, 88, 6.5);
  buildCatenaryBay(33, 0, 34, 88, 6.5);
  buildCatenaryBay(0, -24, 34, 42, 5.5);

  // Continuous Clerestory Daylight Ribbons along the roof bays (Y = 33.6)
  [-16, 16].forEach((rx) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.1, 88), mats.steelBeam);
    beam.position.set(rx, ROOF_BASE - 0.3, 0);
    const coveLight = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 86), mats.glowWarm);
    coveLight.position.set(rx, ROOF_BASE - 0.9, 0);
    scene.add(beam, coveLight);
  });

  // Central Cathedral Triangular-Mesh Glass Skylight Dome soaring from 34m up to 44m!
  const skylightGroup = new THREE.Group();
  skylightGroup.position.set(0, ROOF_BASE, 18);
  const domeGlass = new THREE.Mesh(
    new THREE.SphereGeometry(20, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.44),
    mats.glass
  );
  const domeMesh = new THREE.Mesh(
    new THREE.SphereGeometry(20.1, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.44),
    new THREE.MeshBasicMaterial({ color: 0xd8dfe8, wireframe: true, transparent: true, opacity: 0.65 })
  );
  const domeRing = new THREE.Mesh(new THREE.TorusGeometry(19.5, 0.42, 14, 56), mats.champagneGold);
  domeRing.rotation.x = Math.PI / 2;
  skylightGroup.add(domeGlass, domeMesh, domeRing);

  // Volumetric Architectural Sunlight Shafts streaming down from the 34m Clerestory Dome!
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xfff5e0,
    transparent: true,
    opacity: 0.045,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  [
    [-6, 16, 16],
    [6, 16, 22],
    [0, 18, 26],
  ].forEach(([bx, by, bz]) => {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 6.5, 32, 20, 1, true), beamMat);
    shaft.position.set(bx, by, bz);
    shaft.rotation.z = 0.14;
    shaft.rotation.x = -0.1;
    scene.add(shaft);
  });

  // Monumental Suspended "Google G + X" Architectural Sculpture high in the 38m Atrium!
  const roofX = new THREE.Group();
  roofX.position.set(0, 7.5, 0);

  // 4-color Google "G" Ring on the left
  const gGroup = new THREE.Group();
  gGroup.position.set(-5.2, 0, 0);
  const gColors = [0x4285f4, 0x34a853, 0xfbbc05, 0xea4335];
  gColors.forEach((col, i) => {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(3.2, 0.62, 12, 24, Math.PI * 0.44),
      new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.85, metalness: 0.5, roughness: 0.2 })
    );
    arc.rotation.z = i * (Math.PI * 0.5) - 0.35;
    gGroup.add(arc);
  });
  const gBar = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.95, 0.95),
    new THREE.MeshStandardMaterial({ color: 0x4285f4, emissive: 0x4285f4, emissiveIntensity: 0.85, metalness: 0.5, roughness: 0.2 })
  );
  gBar.position.set(1.5, 0, 0);
  gGroup.add(gBar);

  // Giant Luminous "X" on the right
  const xGroup = new THREE.Group();
  xGroup.position.set(4.8, 0, 0);
  const barA = new THREE.Mesh(new THREE.BoxGeometry(8.5, 1.3, 1.3), mats.glowWarm);
  barA.rotation.z = Math.PI / 4;
  const barB = new THREE.Mesh(new THREE.BoxGeometry(8.5, 1.3, 1.3), mats.glowCyan);
  barB.rotation.z = -Math.PI / 4;
  xGroup.add(barA, barB);

  roofX.add(gGroup, xGroup);
  skylightGroup.add(roofX);
  scene.add(skylightGroup);

  animators.push((t) => {
    roofX.rotation.y = Math.sin(t * 0.25) * 0.22;
  });

  // Helper for lab partition glass walls + signage
  const buildLabDoorSign = (title, subtitle, borderColor, x, z, rotY = 0) => {
    const tex = createSignTexture({
      title,
      subtitle,
      bg: '#141a28',
      borderColor,
      titleColor: '#f5efe6',
      subtitleColor: borderColor,
      fontSize: 44,
      subFontSize: 22,
    });
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 1.25, 0.22),
      new THREE.MeshStandardMaterial({ map: tex })
    );
    sign.position.set(x, Y2 + 4.8, z);
    sign.rotation.y = rotY;
    scene.add(sign);
  };

  const buildGlassPartition = (w, h, x, z, rotY = 0) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.14), mats.glass);
    p.position.set(x, Y2 + h / 2, z);
    p.rotation.y = rotY;
    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, 0.2), mats.champagneGold);
    frameTop.position.set(x, Y2 + h, z);
    frameTop.rotation.y = rotY;
    scene.add(p, frameTop);
  };

  // =========================================================================
  // 2. ✨ 雙宇宙專屬研究室 (2F NW, X: -48..-16, Z: -42..-8)
  // =========================================================================
  const syzGroup = new THREE.Group();
  buildGlassPartition(12, 5.5, -16, -34, Math.PI / 2);
  buildGlassPartition(12, 5.5, -16, -14, Math.PI / 2);
  buildLabDoorSign(
    '✨ 雙宇宙專屬研究室',
    'SHUANGYUZHOU · MULTIVERSE & QUANTUM AI LAB',
    '#d4c098',
    -15.8,
    -24,
    Math.PI / 2
  );

  // Warm oak rug floor inset
  const syzFloor = new THREE.Mesh(new THREE.PlaneGeometry(28, 30), mats.lightOak);
  syzFloor.rotation.x = -Math.PI / 2;
  syzFloor.position.set(-33, Y2 + 0.03, -25);
  syzGroup.add(syzFloor);

  // Floating Multiverse Wavefunction Interferometer Sculpture (Centerpiece)
  const multiHolo = new THREE.Group();
  multiHolo.position.set(-32, Y2 + 2.6, -24);
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.05, 12, 48), mats.glowCyan);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.05, 12, 48), mats.glowViolet);
  const ring3 = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.05, 12, 48), mats.champagneGold);
  const twinSphereA = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 16), mats.glowCyan);
  twinSphereA.position.x = -0.6;
  const twinSphereB = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 16), mats.glowViolet);
  twinSphereB.position.x = 0.6;
  multiHolo.add(ring1, ring2, ring3, twinSphereA, twinSphereB);
  syzGroup.add(multiHolo);

  // Pedestal under sculpture
  const syzPedestal = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.7, 0.5, 32), mats.ivorySmooth);
  syzPedestal.position.set(-32, Y2 + 0.25, -24);
  syzGroup.add(syzPedestal);

  // Curved Research Command Desk + Triple Holographic Monitors
  const syzDesk = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.85, 2.0), mats.ivorySmooth);
  syzDesk.position.set(-33, Y2 + 0.425, -36);
  syzGroup.add(syzDesk);
  [-2.0, 0, 2.0].forEach((mx, i) => {
    const mon = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 1.05, 0.08),
      i === 1 ? mats.glowCyan : mats.glassDark
    );
    mon.position.set(-33 + mx, Y2 + 1.55, -36.5);
    mon.rotation.y = -mx * 0.12;
    syzGroup.add(mon);
  });

  // Illuminated Multiverse Formula Wall
  const syzBoardTex = createFormulaBoardTexture(
    '✨ 雙予宙實驗室 · 多重宇宙波函數推演',
    [
      'Ψ(雙宇宙) = α|現實園區⟩ + β|星際登月⟩',
      'iℏ ∂Ψ/∂t = Ĥ_Moonshot Ψ + V_Entanglement',
      '● AI 模型共鳴度：99.94% (Gemini + Grok 協同)',
      '● 下一階段目標：跨維度虛擬校園無縫對接',
    ],
    '#ebd7ad'
  );
  const syzBoard = new THREE.Mesh(
    new THREE.BoxGeometry(7.6, 3.6, 0.16),
    new THREE.MeshStandardMaterial({ map: syzBoardTex })
  );
  syzBoard.position.set(-33, Y2 + 3.2, -43.5);
  syzGroup.add(syzBoard);

  // Cozy Lounge Sofa + Stargazing Telescope by West Window
  const sofa = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.9, 1.5), mats.ivoryWall);
  sofa.position.set(-44, Y2 + 0.45, -16);
  const telescope = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 2.2, 14), mats.champagneGold);
  telescope.position.set(-46, Y2 + 1.8, -28);
  telescope.rotation.z = 0.55;
  syzGroup.add(sofa, telescope);

  scene.add(syzGroup);

  animators.push((t) => {
    ring1.rotation.x = t * 0.5;
    ring1.rotation.y = t * 0.35;
    ring2.rotation.y = -t * 0.65;
    ring2.rotation.z = t * 0.4;
    ring3.rotation.x = -t * 0.8;
    multiHolo.position.y = Y2 + 2.6 + Math.sin(t * 1.5) * 0.18;
  });

  // =========================================================================
  // 3. 🔭 GROK 的深空天文與推理實驗室 (2F NE, X: 16..48, Z: -42..-8)
  // =========================================================================
  const grokGroup = new THREE.Group();
  buildGlassPartition(12, 5.5, 16, -34, Math.PI / 2);
  buildGlassPartition(12, 5.5, 16, -14, Math.PI / 2);
  buildLabDoorSign(
    '🔭 GROK 深空天文與推理實驗室',
    'GROK · FIRST-PRINCIPLES & RADIO ASTRONOMY',
    '#6ef0c8',
    15.8,
    -24,
    -Math.PI / 2
  );

  const grokFloor = new THREE.Mesh(new THREE.PlaneGeometry(28, 30), mats.techFloor);
  grokFloor.rotation.x = -Math.PI / 2;
  grokFloor.position.set(33, Y2 + 0.03, -25);
  grokGroup.add(grokFloor);

  // Holographic Spiral Galaxy & Pulsar Telemetry Table
  const galaxyTable = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.0, 0.95, 32), mats.darkMetal);
  galaxyTable.position.set(32, Y2 + 0.48, -24);
  const galaxyRim = new THREE.Mesh(new THREE.TorusGeometry(3.35, 0.06, 10, 40), mats.glowMint);
  galaxyRim.rotation.x = Math.PI / 2;
  galaxyRim.position.set(32, Y2 + 0.98, -24);
  grokGroup.add(galaxyTable, galaxyRim);

  // Spiral Galaxy point cloud hovering over Grok's table
  const galCount = 900;
  const galPos = new Float32Array(galCount * 3);
  for (let i = 0; i < galCount; i++) {
    const arm = i % 3;
    const dist = Math.pow(Math.random(), 0.7) * 2.9;
    const angle = dist * 2.4 + (arm * Math.PI * 2) / 3 + (Math.random() - 0.5) * 0.45;
    galPos[i * 3] = Math.cos(angle) * dist;
    galPos[i * 3 + 1] = (Math.random() - 0.5) * 0.35 * (1 - dist / 3.2);
    galPos[i * 3 + 2] = Math.sin(angle) * dist;
  }
  const galGeo = new THREE.BufferGeometry();
  galGeo.setAttribute('position', new THREE.BufferAttribute(galPos, 3));
  const galaxyPoints = new THREE.Points(
    galGeo,
    new THREE.PointsMaterial({ color: 0x6ef0c8, size: 0.08, transparent: true, opacity: 0.9 })
  );
  galaxyPoints.position.set(32, Y2 + 2.1, -24);
  grokGroup.add(galaxyPoints);

  // Grok's First-Principles Board
  const grokBoardTex = createFormulaBoardTexture(
    '🔭 GROK · 第一性原理與深空射電遙測',
    [
      '● 射電望遠鏡鎖定：半人馬座 α 星系訊號追蹤中',
      '● 推理原則：剝離假設 → 回到物理定律 → 重新建構',
      '● 宇宙微波背景輻射雜訊比：-142 dBm (極度清晰)',
      '● 備註：別忘了去 1F 拿 X Coffee，特斯拉又在放電了',
    ],
    '#6ef0c8'
  );
  const grokBoard = new THREE.Mesh(
    new THREE.BoxGeometry(7.6, 3.6, 0.16),
    new THREE.MeshStandardMaterial({ map: grokBoardTex })
  );
  grokBoard.position.set(33, Y2 + 3.2, -43.5);
  grokGroup.add(grokBoard);

  // Obsidian Research Desk
  const grokDesk = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.85, 1.8), mats.darkMetal);
  grokDesk.position.set(33, Y2 + 0.425, -36);
  grokGroup.add(grokDesk);

  scene.add(grokGroup);

  animators.push((t) => {
    galaxyPoints.rotation.y = t * 0.35;
  });

  // =========================================================================
  // 4. 🧬 JULIAN VANCE 的前沿科技與戰略研究室 (2F SW, X: -48..-16, Z: 8..42)
  // =========================================================================
  const vanceGroup = new THREE.Group();
  buildGlassPartition(12, 5.5, -16, 14, Math.PI / 2);
  buildGlassPartition(12, 5.5, -16, 34, Math.PI / 2);
  buildLabDoorSign(
    '🧬 JULIAN VANCE 戰略與系統研究室',
    'JULIAN VANCE · MOONSHOT SYSTEMS & ARCHITECTURE',
    '#6ec8ff',
    -15.8,
    24,
    Math.PI / 2
  );

  // Warm oak architectural flooring
  const vanceFloor = new THREE.Mesh(new THREE.PlaneGeometry(28, 30), mats.lightOak);
  vanceFloor.rotation.x = -Math.PI / 2;
  vanceFloor.position.set(-33, Y2 + 0.03, 25);
  vanceGroup.add(vanceFloor);

  // 3D Architectural Holographic Campus Sandtable (Miniature Google X Campus!)
  const sandTable = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.9, 4.4), mats.titanium);
  sandTable.position.set(-32, Y2 + 0.45, 24);
  const sandGlass = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.08, 4.0), mats.glowCyan);
  sandGlass.position.set(-32, Y2 + 0.94, 24);
  vanceGroup.add(sandTable, sandGlass);

  // Miniature translucent campus buildings on Vance's sandtable
  [
    [-1.8, -0.7, 1.2, 0.9, 1.0],
    [0, 0, 1.8, 1.3, 1.4],
    [1.9, 0.6, 1.1, 0.8, 1.1],
    [-1.4, 0.9, 0.9, 0.6, 0.9],
  ].forEach(([bx, bz, bw, bh, bd]) => {
    const miniBldg = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mats.glowCyan);
    miniBldg.position.set(-32 + bx, Y2 + 1.0 + bh / 2, 24 + bz);
    vanceGroup.add(miniBldg);
  });

  // Julian Vance's Strategic Roadmap Wall
  const vanceBoardTex = createFormulaBoardTexture(
    '🧬 JULIAN VANCE · GOOGLE X 登月計畫架構圖',
    [
      '● PHASE 1：雙予宙登月總部室內外雙向串接 [進行中]',
      '● PHASE 2：火星生態穹頂與水耕閉環驗證 [94%]',
      '● PHASE 3：特邀尼古拉·特斯拉無線供電試驗 [安全等級 A]',
      '● 團隊狀態：雙宇宙 / Grok / Vance 全員在線',
    ],
    '#6ec8ff'
  );
  const vanceBoard = new THREE.Mesh(
    new THREE.BoxGeometry(7.6, 3.6, 0.16),
    new THREE.MeshStandardMaterial({ map: vanceBoardTex })
  );
  vanceBoard.position.set(-33, Y2 + 3.2, 43.2);
  vanceBoard.rotation.y = Math.PI;
  vanceGroup.add(vanceBoard);

  // Executive Desk + Bookshelf
  const vanceDesk = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.85, 1.9), mats.ivorySmooth);
  vanceDesk.position.set(-33, Y2 + 0.425, 36);
  const bookshelf = new THREE.Mesh(new THREE.BoxGeometry(1.0, 4.2, 6.2), mats.walnutWood);
  bookshelf.position.set(-47.5, Y2 + 2.1, 24);
  vanceGroup.add(vanceDesk, bookshelf);

  scene.add(vanceGroup);

  // =========================================================================
  // 5. ⚡ 尼古拉·特斯拉特邀客座實驗室 (2F SE, X: 16..48, Z: 8..42)
  // =========================================================================
  const teslaGroup = new THREE.Group();
  buildGlassPartition(12, 5.5, 16, 14, Math.PI / 2);
  buildGlassPartition(12, 5.5, 16, 34, Math.PI / 2);
  buildLabDoorSign(
    '⚡ 尼古拉·特斯拉特邀客座工坊',
    'NIKOLA TESLA GUEST LAB · HIGH-VOLTAGE & WIRELESS ENERGY',
    '#b88cff',
    15.8,
    24,
    -Math.PI / 2
  );

  // Rich dark walnut/tech hybrid floor
  const teslaFloor = new THREE.Mesh(new THREE.PlaneGeometry(28, 30), mats.techFloor);
  teslaFloor.rotation.x = -Math.PI / 2;
  teslaFloor.position.set(33, Y2 + 0.03, 25);
  teslaGroup.add(teslaFloor);

  // Centerpiece: Safety Glass Containment Cylinder + Giant Copper Tesla Coil!
  const coilGroup = new THREE.Group();
  coilGroup.position.set(33, Y2, 24);

  const coilBase = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.0, 0.7, 24), mats.darkMetal);
  coilBase.position.y = 0.35;
  const primaryCoil = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.14, 12, 32), mats.copper);
  primaryCoil.rotation.x = Math.PI / 2;
  primaryCoil.position.y = 1.1;
  const secondaryCoil = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 4.2, 24), mats.copper);
  secondaryCoil.position.y = 2.8;
  const toroidTop = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.42, 16, 36), mats.brass);
  toroidTop.rotation.x = Math.PI / 2;
  toroidTop.position.y = 5.1;
  const safetyGlass = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.5, 7.2, 24, 1, true), mats.glass);
  safetyGlass.position.y = 3.6;

  coilGroup.add(coilBase, primaryCoil, secondaryCoil, toroidTop, safetyGlass);

  // Dynamic Electric Arcs (6 jagged lightning bolts radiating from the toroid!)
  const arcMat = new THREE.LineBasicMaterial({ color: 0xb78cff, transparent: true, opacity: 0.92 });
  const arcs = [];
  for (let i = 0; i < 6; i++) {
    const pts = [];
    for (let s = 0; s <= 10; s++) pts.push(new THREE.Vector3());
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const line = new THREE.Line(geo, arcMat);
    coilGroup.add(line);
    arcs.push(line);
  }

  // Ring of 8 Wireless Glass Lightbulbs around the containment zone!
  const wirelessBulbs = [];
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff5d6,
    emissive: 0xffd978,
    emissiveIntensity: 0.35,
    roughness: 0.2,
  });
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const bx = Math.cos(ang) * 5.2;
    const bz = Math.sin(ang) * 5.2;
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.18, 1.5, 10), mats.brass);
    stand.position.set(bx, 0.75, bz);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), bulbMat);
    bulb.position.set(bx, 1.68, bz);
    coilGroup.add(stand, bulb);
    wirelessBulbs.push(bulb);
  }

  const teslaLight = new THREE.PointLight(0x9b6bff, 22, 24);
  teslaLight.position.set(0, 5.4, 0);
  coilGroup.add(teslaLight);
  teslaGroup.add(coilGroup);

  // Vintage Walnut AC Blueprint Desk + Wardenclyffe Tower Mini-Model
  const teslaDesk = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.9, 1.8), mats.walnutWood);
  teslaDesk.position.set(33, Y2 + 0.45, 36);
  const wardenclyffe = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.2, 8), mats.brass);
  wardenclyffe.position.set(31.5, Y2 + 2.0, 36);
  const wardenDome = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 12), mats.copper);
  wardenDome.position.set(31.5, Y2 + 3.1, 36);
  teslaGroup.add(teslaDesk, wardenclyffe, wardenDome);

  const teslaBoardTex = createFormulaBoardTexture(
    '⚡ NIKOLA TESLA · 交流電與全球無線輸電手稿',
    [
      '「如果你想了解宇宙的秘密，請從能量、頻率與振動思考。」',
      '● 共振頻率：142.8 kHz · 無線能量傳輸效率：96.4%',
      '● 特斯拉線圈狀態：安全隔離罩已鎖定 · 可隨時示範',
      '● 致 雙宇宙與 Google X 團隊：感謝提供如此完美的工坊！',
    ],
    '#c8a2ff'
  );
  const teslaBoard = new THREE.Mesh(
    new THREE.BoxGeometry(7.6, 3.6, 0.16),
    new THREE.MeshStandardMaterial({ map: teslaBoardTex })
  );
  teslaBoard.position.set(33, Y2 + 3.2, 43.2);
  teslaBoard.rotation.y = Math.PI;
  teslaGroup.add(teslaBoard);

  scene.add(teslaGroup);

  // Tesla Demo State
  let teslaOverdrive = false;
  animators.push((t) => {
    const radius = teslaOverdrive ? 3.2 : 2.3;
    const jitter = teslaOverdrive ? 0.42 : 0.22;
    arcs.forEach((line, idx) => {
      const posAttr = line.geometry.attributes.position;
      const baseAng = t * (teslaOverdrive ? 4.5 : 1.8) + (idx * Math.PI * 2) / arcs.length;
      const startX = Math.cos(baseAng) * 1.4;
      const startZ = Math.sin(baseAng) * 1.4;
      const endX = Math.cos(baseAng + Math.sin(t * 7 + idx) * 0.4) * radius;
      const endZ = Math.sin(baseAng + Math.cos(t * 7 + idx) * 0.4) * radius;
      const endY = 5.1 + (Math.sin(t * 11 + idx) - 0.3) * (teslaOverdrive ? 1.8 : 1.0);

      for (let s = 0; s <= 10; s++) {
        const u = s / 10;
        const x = startX + (endX - startX) * u + (s > 0 && s < 10 ? (Math.random() - 0.5) * jitter : 0);
        const y = 5.1 + (endY - 5.1) * u + (s > 0 && s < 10 ? (Math.random() - 0.5) * jitter : 0);
        const z = startZ + (endZ - startZ) * u + (s > 0 && s < 10 ? (Math.random() - 0.5) * jitter : 0);
        posAttr.setXYZ(s, x, y, z);
      }
      posAttr.needsUpdate = true;
    });

    teslaLight.intensity = (teslaOverdrive ? 52 : 22) + Math.sin(t * 24) * 6;
    bulbMat.emissiveIntensity = teslaOverdrive ? 2.4 : 0.35;
  });

  interactables.push({
    id: 'tesla-coil-demo',
    position: new THREE.Vector3(26.5, Y2 + 1.2, 24),
    radius: 3.6,
    prompt: '啟動／關閉「特斯拉高壓無線輸電示範」',
    onInteract: (ctx) => {
      teslaOverdrive = !teslaOverdrive;
      ctx.showToast(
        teslaOverdrive
          ? '⚡ 高壓無線輸電啟動！8 盞無線燈泡已隔空點亮！'
          : '⚡ 特斯拉線圈已切換回低功率待機模式。'
      );
    },
  });

  // =========================================================================
  // 6. 🤖 ROBOTICS PROTOTYPING BAY & 2F CANTILEVERED VIEWING BALCONY (South)
  // =========================================================================
  // Animated 6-Axis Robotic Arm on 2F South Skybridge (X: -7, Z: 39)
  const robotBase = new THREE.Group();
  robotBase.position.set(-7, Y2, 39);
  const rPed = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.95, 0.8, 16), mats.titanium);
  rPed.position.y = 0.4;
  const rArm1 = new THREE.Group();
  rArm1.position.y = 0.85;
  const rSeg1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.8, 0.28), mats.ivorySmooth);
  rSeg1.position.y = 0.9;
  const rJoint = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), mats.champagneGold);
  rJoint.position.y = 1.8;
  const rArm2 = new THREE.Group();
  rArm2.position.y = 1.8;
  const rSeg2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.4, 0.22), mats.ivorySmooth);
  rSeg2.position.y = 0.7;
  const rTip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.35, 10), mats.glowMint);
  rTip.position.y = 1.5;
  rArm2.add(rSeg2, rTip);
  rArm1.add(rSeg1, rJoint, rArm2);
  robotBase.add(rPed, rArm1);
  scene.add(robotBase);

  animators.push((t) => {
    rArm1.rotation.y = Math.sin(t * 0.9) * 1.1;
    rArm1.rotation.z = Math.sin(t * 1.3) * 0.35;
    rArm2.rotation.z = -0.6 + Math.cos(t * 1.7) * 0.5;
  });

  // Cantilevered Viewing Balcony extending South (X: -12..12, Z: 45..52, Y=10)
  const balconyFloor = new THREE.Mesh(new THREE.BoxGeometry(24, 0.32, 7.5), mats.lightOak);
  balconyFloor.position.set(0, Y2 - 0.16, 48.75);
  scene.add(balconyFloor);
  addRailing(24, 0.1, 0, 52.4);
  addRailing(0.1, 7.5, -11.95, 48.75);
  addRailing(0.1, 7.5, 11.95, 48.75);

  // White outdoor lounge chairs & round coffee table on the balcony
  const bTable = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.6, 20), mats.ivorySmooth);
  bTable.position.set(5, Y2 + 0.3, 49);
  const chair1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.75, 0.9), mats.ivoryWall);
  chair1.position.set(3.4, Y2 + 0.38, 49);
  const chair2 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.75, 0.9), mats.ivoryWall);
  chair2.position.set(6.6, Y2 + 0.38, 49);
  scene.add(bTable, chair1, chair2);

  return { animators, interactables };
}
