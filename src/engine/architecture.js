import * as THREE from 'three';
import {
  createGoogleGTexture,
  createGoogleXSignTexture,
  createArchSignTexture,
  createDataWallTexture,
  createBotanicalLeafTexture,
  createEarthTexture,
  createMoonTexture,
  createTPURackTexture,
  createMiniHoloTelemetryTexture,
  createLinenPillowTexture,
  createReceptionMarbleTexture,
  createMonitorDashboardTexture,
} from './materials.js';

export const FLOOR2_Y = 11;
const WALL_H = 32;

export function buildGoogleXCampus(scene, mats) {
  const animators = [];
  const interactables = [];
  const clickableScreens = [];

  // =========================================================================
  // 1. PHOTOREALISTIC 360° SILICON VALLEY GOOGLE CAMPUS WINDOW PANORAMA BACKDROP
  // =========================================================================
  // Real architectural photography mapped onto a 115m-radius seamless mirrored cylinder
  // right outside the glass curtain walls for genuine depth, perspective & parallax!
  const texLoader = new THREE.TextureLoader();
  const panoTex = texLoader.load('./campus-panorama.jpg');
  panoTex.colorSpace = THREE.SRGBColorSpace;
  panoTex.wrapS = THREE.MirroredRepeatWrapping;
  panoTex.wrapT = THREE.ClampToEdgeWrapping;
  panoTex.repeat.set(3, 1);

  const panoCylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(88, 88, 72, 64, 1, true),
    new THREE.MeshBasicMaterial({ map: panoTex, side: THREE.BackSide })
  );
  // Crisp eye-level Silicon Valley campus panorama right outside BOTH 1F and 2F glass curtain walls!
  panoCylinder.position.set(0, 18, 0);
  scene.add(panoCylinder);

  const loadPhotoTex = (path, repeatX = 1) => {
    const tex = texLoader.load(path);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 16;
    if (repeatX > 1) {
      tex.wrapS = THREE.MirroredRepeatWrapping;
      tex.repeat.set(repeatX, 1);
    }
    return tex;
  };

  // Photorealistic 1F & 2F Interior Architectural Photo Materials
  const lobbyWallPhotoMat = new THREE.MeshStandardMaterial({
    map: loadPhotoTex('./lobby-wall-1f.jpg'),
    roughness: 0.42,
    metalness: 0.04,
  });
  const spaceWallPhotoMat = new THREE.MeshBasicMaterial({
    map: loadPhotoTex('./space-dome-1f.jpg', 2),
    side: THREE.BackSide,
  });
  const marsWallPhotoMat = new THREE.MeshBasicMaterial({
    map: loadPhotoTex('./mars-vista-1f.jpg', 2),
    side: THREE.BackSide,
  });
  const quantumWallPhotoMat = new THREE.MeshStandardMaterial({
    map: loadPhotoTex('./quantum-lab-1f.jpg'),
    roughness: 0.32,
    metalness: 0.15,
  });
  const teslaWallPhotoMat = new THREE.MeshStandardMaterial({
    map: loadPhotoTex('./tesla-lab-2f.jpg'),
    roughness: 0.38,
    metalness: 0.12,
  });
  const grokWallPhotoMat = new THREE.MeshStandardMaterial({
    map: loadPhotoTex('./space-dome-1f.jpg'),
    roughness: 0.3,
    metalness: 0.1,
  });

  // Mount crisp photorealistic architectural elevation panels on 1F West & East Atrium walls
  [
    { x: -19.68, z: 27, rotY: Math.PI / 2 },
    { x: -19.68, z: -1, rotY: Math.PI / 2 },
    { x: 19.68, z: 27, rotY: -Math.PI / 2 },
    { x: 19.68, z: -1, rotY: -Math.PI / 2 },
  ].forEach(({ x, z, rotY }) => {
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(18, FLOOR2_Y), lobbyWallPhotoMat);
    panel.position.set(x, FLOOR2_Y / 2, z);
    panel.rotation.y = rotY;
    scene.add(panel);
  });

  // 1F Quantum AI Core Photorealistic Cleanroom Back & Flanking Feature Walls
  const qBackPhoto = new THREE.Mesh(new THREE.PlaneGeometry(34, FLOOR2_Y), quantumWallPhotoMat);
  qBackPhoto.position.set(0, FLOOR2_Y / 2, -44.2);
  scene.add(qBackPhoto);
  [-17.8, 17.8].forEach((qx) => {
    const qSide = new THREE.Mesh(new THREE.PlaneGeometry(30, FLOOR2_Y), quantumWallPhotoMat);
    qSide.position.set(qx, FLOOR2_Y / 2, -28);
    qSide.rotation.y = qx < 0 ? Math.PI / 2 : -Math.PI / 2;
    scene.add(qSide);
  });

  // 2F ALL FOUR RESEARCHER SUITES — Photorealistic Architectural Feature Divider Walls!
  // (Placed along Z = -8 and Z = +8 dividing NW/SW and NE/SE suites while keeping outer panoramic glass completely open!)
  const addSuitePhotoWall = (x, z, w, h, mat, rotY) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(x, FLOOR2_Y + h / 2, z);
    m.rotation.y = rotY;
    scene.add(m);
  };
  // 雙宇宙 Suite (2F NW): Luxury limestone + oak slats + glass lounge feature wall
  addSuitePhotoWall(-33, -8.2, 30, 8.8, lobbyWallPhotoMat, Math.PI);
  // Julian Vance Suite (2F SW): Matching architectural executive feature wall
  addSuitePhotoWall(-33, 8.2, 30, 8.8, lobbyWallPhotoMat, 0);
  // Grok Suite (2F NE): Deep space observatory + Quantum AI panoramic feature wall
  addSuitePhotoWall(33, -8.2, 30, 8.8, grokWallPhotoMat, Math.PI);
  // Nikola Tesla Guest Workshop (2F SE): Retro-futuristic walnut + brass coil feature wall
  addSuitePhotoWall(33, 8.2, 30, 8.8, teslaWallPhotoMat, 0);

  // Subtle sunlit stone ground apron immediately outside the glass curtain walls
  const stonePlaza = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    new THREE.MeshStandardMaterial({ color: 0xc9c6be, roughness: 0.78 })
  );
  stonePlaza.rotation.x = -Math.PI / 2;
  stonePlaza.position.set(0, -0.42, 0);
  scene.add(stonePlaza);

  // Crisp 1F Natural Sunlight Patches streaming onto the seamless ivory floor through South glass!
  const sunPatchMat = new THREE.MeshBasicMaterial({
    color: 0xfff8e6,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  });
  [-22, -11, 0, 11, 22].forEach((sx) => {
    const patch = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 11), sunPatchMat);
    patch.rotation.x = -Math.PI / 2;
    patch.position.set(sx, 0.012, 39.2);
    scene.add(patch);
  });

  // =========================================================================
  // 2. SOARING 32m–40m CURVED BLUE-GLASS GOOGLE PAVILION SHELL & VAULTED ROOF
  // =========================================================================
  // 1F Seamless Warm Ivory Microcement Architectural Floor (One clean continuous surface!)
  const floor1 = new THREE.Mesh(new THREE.BoxGeometry(100, 0.4, 90), mats.terrazzo);
  floor1.position.set(0, -0.2, 0);
  floor1.receiveShadow = true;
  scene.add(floor1);

  // Blue-Grey Reflective Curtain-Wall Facade with Anodized Aluminum Mullions & Brise-Soleil Louvers
  const buildCurtainWall = (w, h, x, y, z, rotY = 0) => {
    const g = new THREE.Group();
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mats.curtainGlass);
    g.add(glass);

    const cols = Math.max(2, Math.floor(w / 4.5));
    for (let i = 0; i <= cols; i++) {
      const mx = -w / 2 + (w / cols) * i;
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.14, h, 0.28), mats.anodizedAluminum);
      mullion.position.set(mx, 0, 0);
      g.add(mullion);
    }
    // Horizontal spandrel beams & subtle shading louvers
    [-5, 6, 15.8].forEach((hy, idx) => {
      const transom = new THREE.Mesh(
        new THREE.BoxGeometry(w, idx === 0 ? 0.45 : 0.26, 0.36),
        idx === 0 ? mats.darkSteel : mats.anodizedAluminum
      );
      transom.position.set(0, hy, 0);
      g.add(transom);
    });
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    scene.add(g);
  };

  buildCurtainWall(45, WALL_H, -27.5, WALL_H / 2, 45, 0);
  buildCurtainWall(45, WALL_H, 27.5, WALL_H / 2, 45, 0);
  const entranceTopGlass = new THREE.Mesh(new THREE.PlaneGeometry(10, WALL_H - 6), mats.curtainGlass);
  entranceTopGlass.position.set(0, 6 + (WALL_H - 6) / 2, 45);
  scene.add(entranceTopGlass);
  buildCurtainWall(90, WALL_H, -50, WALL_H / 2, 0, Math.PI / 2);
  buildCurtainWall(90, WALL_H, 50, WALL_H / 2, 0, -Math.PI / 2);
  buildCurtainWall(100, WALL_H, 0, WALL_H / 2, -45, 0);

  // Monumental Google Bay View Cruciform Structural Steel Columns (rising full 32m!)
  [
    [-49, 44], [49, 44], [-49, -44], [49, -44],
    [-16.5, 36], [16.5, 36], [-16.5, 8], [16.5, 8],
    [-16.5, -12], [16.5, -12],
  ].forEach(([cx, cz]) => {
    const col = new THREE.Group();
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(1.35, WALL_H + 1, 0.38), mats.anodizedAluminum);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.38, WALL_H + 1, 1.35), mats.anodizedAluminum);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.3, 0.5, 20), mats.concrete);
    base.position.y = -WALL_H / 2 + 0.25;
    col.add(b1, b2, base);
    col.position.set(cx, WALL_H / 2, cz);
    scene.add(col);
  });

  // Soaring 32m–40m Vaulted Steel-Arch Skylight Roof (Curved Architectural Trusses + Clerestory Light!)
  const archCount = 9;
  for (let i = 0; i < archCount; i++) {
    const z = -42 + (i / (archCount - 1)) * 84;
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-50, WALL_H, z),
      new THREE.Vector3(0, WALL_H + 12, z),
      new THREE.Vector3(50, WALL_H, z)
    );
    const archGeo = new THREE.TubeGeometry(curve, 36, 0.34, 10, false);
    const archMesh = new THREE.Mesh(archGeo, mats.anodizedAluminum);
    scene.add(archMesh);

    // Recessed warm architectural LED ribbon along the underside of every other steel arch
    if (i % 2 === 1) {
      const ledCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-48, WALL_H - 0.35, z),
        new THREE.Vector3(0, WALL_H + 11.6, z),
        new THREE.Vector3(48, WALL_H - 0.35, z)
      );
      const ledMesh = new THREE.Mesh(new THREE.TubeGeometry(ledCurve, 32, 0.08, 6, false), mats.ledWarm);
      scene.add(ledMesh);
    }
  }

  // Translucent curved glass skylight shell spanning the vaulted roof arches
  const roofGeo = new THREE.PlaneGeometry(100, 90, 28, 12);
  roofGeo.rotateX(Math.PI / 2);
  const rPos = roofGeo.attributes.position;
  for (let i = 0; i < rPos.count; i++) {
    const nx = rPos.getX(i) / 50; // -1..1
    rPos.setY(i, (1 - nx * nx) * 6.2);
  }
  roofGeo.computeVertexNormals();
  const roofGlass = new THREE.Mesh(roofGeo, mats.clearGlass);
  roofGlass.position.set(0, WALL_H + 0.2, 0);
  scene.add(roofGlass);

  // Longitudinal steel purlins connecting the arches
  [-36, -18, 0, 18, 36].forEach((px) => {
    const nx = px / 50;
    const py = WALL_H + (1 - nx * nx) * 6.0;
    const purlin = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.35, 90), mats.anodizedAluminum);
    purlin.position.set(px, py, 0);
    scene.add(purlin);
  });

  // Monumental Suspended "Google G + X" Architectural Sculpture high in the 36m Atrium!
  const roofSculpture = new THREE.Group();
  roofSculpture.position.set(0, 31.5, 22);
  const gRing = new THREE.Group();
  gRing.position.set(-4.6, 0, 0);
  [0x4285f4, 0x34a853, 0xfbbc05, 0xea4335].forEach((col, i) => {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(2.8, 0.52, 14, 28, Math.PI * 0.44),
      new THREE.MeshPhysicalMaterial({ color: col, emissive: col, emissiveIntensity: 0.65, roughness: 0.12, metalness: 0.3, clearcoat: 1.0 })
    );
    arc.rotation.z = i * (Math.PI * 0.5) - 0.35;
    gRing.add(arc);
  });
  const gBar = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.84, 0.84),
    new THREE.MeshPhysicalMaterial({ color: 0x4285f4, emissive: 0x4285f4, emissiveIntensity: 0.65, roughness: 0.12, clearcoat: 1.0 })
  );
  gBar.position.set(1.3, 0, 0);
  gRing.add(gBar);

  const xSculpt = new THREE.Group();
  xSculpt.position.set(4.2, 0, 0);
  const xA = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.1, 1.1), mats.champagneGold);
  xA.rotation.z = Math.PI / 4;
  const xB = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.1, 1.1), mats.ledCyan);
  xB.rotation.z = -Math.PI / 4;
  xSculpt.add(xA, xB);
  roofSculpture.add(gRing, xSculpt);
  scene.add(roofSculpture);

  animators.push((t) => {
    roofSculpture.rotation.y = Math.sin(t * 0.25) * 0.16;
  });

  // =========================================================================
  // 3. 1F REAL GOOGLE LOBBY (Entrance, Planter Islands, Wood-Slat Pod, Lounge, Elevator)
  // =========================================================================
  // Sliding Automatic Glass Entrance Doors (Z = 44.8)
  const leftDoor = new THREE.Mesh(new THREE.BoxGeometry(4.6, 5.4, 0.12), mats.curtainGlass);
  leftDoor.position.set(-2.35, 2.7, 44.8);
  const rightDoor = new THREE.Mesh(new THREE.BoxGeometry(4.6, 5.4, 0.12), mats.curtainGlass);
  rightDoor.position.set(2.35, 2.7, 44.8);
  scene.add(leftDoor, rightDoor);

  // Entrance Header Sign (4-color Google + X)
  const entranceSign = new THREE.Mesh(
    new THREE.BoxGeometry(11.2, 2.1, 0.32),
    new THREE.MeshStandardMaterial({ map: createGoogleXSignTexture({}), roughness: 0.2 })
  );
  entranceSign.position.set(0, 6.4, 44.5);
  scene.add(entranceSign);

  // Prominent Light-Background Google X Architectural Banner facing the player on 2F bridge
  const atriumBanner = new THREE.Mesh(
    new THREE.BoxGeometry(12.0, 2.4, 0.26),
    new THREE.MeshStandardMaterial({
      map: createGoogleXSignTexture({ lightBg: true, subtitle: '雙予宙實驗室 · GOOGLE X MOONSHOT FACTORY' }),
      roughness: 0.22,
    })
  );
  atriumBanner.position.set(0, 9.6, 10.3);
  scene.add(atriumBanner);

  animators.push((t, dt, p) => {
    const near = Math.abs(p.x) < 6 && p.z > 40 && p.y < 3 && p.y > -10;
    const target = near ? 4.3 : 2.35;
    leftDoor.position.x += (-target - leftDoor.position.x) * Math.min(1, dt * 5);
    rightDoor.position.x += (target - rightDoor.position.x) * Math.min(1, dt * 5);
  });

  interactables.push({
    id: 'ai-studio-door',
    position: new THREE.Vector3(0, 1.5, 42.5),
    radius: 3.8,
    prompt: '開啟「AI Studio 室外園區」對接介面',
    onInteract: (ctx) => ctx.openBridgeModal(),
  });

  // Stepped Dark Feature Lobby Ceiling Soffit with Warm Downlights + Cyan Cove Strip
  const soffit = new THREE.Mesh(new THREE.BoxGeometry(28, 0.65, 9.5), mats.darkSteel);
  soffit.position.set(0, 10.2, 39.2);
  const soffitCove = new THREE.Mesh(new THREE.BoxGeometry(28.2, 0.1, 9.7), mats.ledCyan);
  soffitCove.position.set(0, 9.85, 39.2);
  scene.add(soffit, soffitCove);
  for (let dx = -10; dx <= 10; dx += 4) {
    const dl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 16), mats.ledWarm);
    dl.position.set(dx, 9.84, 39.2);
    scene.add(dl);
  }

  // Real Google X Concierge Reception Desk right inside the entrance (Fluted Travertine Marble + Giant Clickable Live Monitors!)
  const reception = new THREE.Group();
  reception.position.set(0, 0, 38.2);
  const recMarbleMat = new THREE.MeshStandardMaterial({
    map: createReceptionMarbleTexture(),
    roughness: 0.3,
    metalness: 0.08,
  });
  const recBase = new THREE.Mesh(new THREE.BoxGeometry(6.2, 1.08, 1.45), recMarbleMat);
  recBase.position.y = 0.54;
  recBase.castShadow = true;
  recBase.receiveShadow = true;
  const recTop = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.09, 1.65), mats.lightOak);
  recTop.position.y = 1.12;
  recTop.castShadow = true;
  const recGold = new THREE.Mesh(new THREE.BoxGeometry(6.26, 0.08, 1.48), mats.champagneGold);
  recGold.position.y = 0.1;

  // Twin LARGE Ultrawide Live OLED Monitors (1.85m x 1.04m) with Real Live Dashboards + Direct 3D Click!
  const leftScreenTex = createMonitorDashboardTexture('left');
  const rightScreenTex = createMonitorDashboardTexture('right');
  [
    { mx: -1.45, tex: leftScreenTex, tab: 'telemetry' },
    { mx: 1.45, tex: rightScreenTex, tab: 'missions' },
  ].forEach(({ mx, tex, tab }) => {
    const standFoot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.28), mats.anodizedAluminum);
    standFoot.position.set(mx, 1.18, -0.05);
    const standNeck = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.12), mats.anodizedAluminum);
    standNeck.position.set(mx, 1.36, -0.05);

    // Sleek dark-aluminum monitor chassis
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.92, 1.1, 0.06), mats.darkSteel);
    body.position.set(mx, 1.88, -0.05);
    body.castShadow = true;

    // Live crisp OLED display on BOTH sides so it's readable from entrance & lobby!
    const screenMat = new THREE.MeshStandardMaterial({
      map: tex,
      emissive: 0x102238,
      emissiveIntensity: 0.55,
      roughness: 0.15,
    });
    const frontDisp = new THREE.Mesh(new THREE.PlaneGeometry(1.84, 1.02), screenMat);
    frontDisp.position.set(mx, 1.88, -0.085);
    frontDisp.rotation.y = Math.PI;
    frontDisp.userData = { virtualScreen: true, defaultTab: tab };

    const backDisp = new THREE.Mesh(new THREE.PlaneGeometry(1.84, 1.02), screenMat);
    backDisp.position.set(mx, 1.88, -0.015);
    backDisp.userData = { virtualScreen: true, defaultTab: tab };

    clickableScreens.push(frontDisp, backDisp);
    reception.add(standFoot, standNeck, body, frontDisp, backDisp);
  });
  reception.add(recBase, recTop, recGold);
  scene.add(reception);

  interactables.push({
    id: 'reception-terminal',
    position: new THREE.Vector3(0, 1.6, 37.2),
    radius: 4.0,
    prompt: '開啟「Google X 全息指揮大螢幕」（或直接滑鼠點擊電腦螢幕）',
    onInteract: (ctx) => ctx.openVirtualScreen('telemetry'),
  });

  // Helper: Build a smooth rounded-rectangle architectural tier (beveled stadium profile)
  const createRoundedTierGeo = (w, d, h, radius = 0.55) => {
    const hw = w / 2, hd = d / 2, r = Math.min(radius, hw, hd);
    const shape = new THREE.Shape();
    shape.moveTo(-hw + r, -hd);
    shape.lineTo(hw - r, -hd);
    shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
    shape.lineTo(hw, hd - r);
    shape.quadraticCurveTo(hw, hd, hw - r, hd);
    shape.lineTo(-hw + r, hd);
    shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
    shape.lineTo(-hw, -hd + r);
    shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: h,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 3,
      curveSegments: 14,
    });
    geo.rotateX(-Math.PI / 2);
    return geo;
  };

  // Helper: Build a realistic curved botanical leaf blade (no lumpy spheres/dodecahedrons!)
  const createLeafBladeGeo = (length = 0.9, width = 0.22, arch = 0.35) => {
    const geo = new THREE.PlaneGeometry(width, length, 2, 7);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i) + length / 2; // 0 at base -> length at tip
      const u = y / length;
      // Taper width smoothly at base and pointed tip
      const profile = Math.sin(Math.pow(u, 0.72) * Math.PI);
      const bendZ = Math.pow(u, 1.85) * arch;
      const cupZ = Math.abs(x) * 0.14;
      pos.setXYZ(i, x * profile, y - Math.pow(u, 2.2) * arch * 0.45, bendZ + cupZ);
    }
    geo.computeVertexNormals();
    return geo;
  };

  const fernLeafGeo = createLeafBladeGeo(0.95, 0.2, 0.48);
  const broadLeafGeo = createLeafBladeGeo(1.15, 0.36, 0.32);
  const snakeLeafGeo = createLeafBladeGeo(0.85, 0.14, 0.06);
  const leafMatDeep = new THREE.MeshStandardMaterial({ map: createBotanicalLeafTexture('#23592a', '#3d823e'), roughness: 0.42, metalness: 0.04, side: THREE.DoubleSide });
  const leafMatMid = new THREE.MeshStandardMaterial({ map: createBotanicalLeafTexture('#337a36', '#5cb04b'), roughness: 0.4, metalness: 0.04, side: THREE.DoubleSide });
  const leafMatFresh = new THREE.MeshStandardMaterial({ map: createBotanicalLeafTexture('#49943d', '#7cc95c'), roughness: 0.38, metalness: 0.03, side: THREE.DoubleSide });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x2b2017, roughness: 0.95 });
  const pebbleMat = new THREE.MeshStandardMaterial({ color: 0xd8d4cc, roughness: 0.72 });
  const flowerMat = new THREE.MeshStandardMaterial({ color: 0xfaf8f2, roughness: 0.4, side: THREE.DoubleSide });

  // Architectural Potted Indoor Botanical Trees (Real branching stems + individual curved leaves!)
  const addArchPlant = (px, py, pz, scale = 1.0) => {
    const p = new THREE.Group();
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.46 * scale, 0.34 * scale, 0.68 * scale, 24), mats.concrete);
    pot.position.y = 0.34 * scale;
    pot.castShadow = true;
    pot.receiveShadow = true;
    const potRim = new THREE.Mesh(new THREE.TorusGeometry(0.46 * scale, 0.025 * scale, 10, 24), mats.champagneGold);
    potRim.rotation.x = Math.PI / 2;
    potRim.position.y = 0.68 * scale;
    const potSoil = new THREE.Mesh(new THREE.CylinderGeometry(0.42 * scale, 0.42 * scale, 0.06 * scale, 20), soilMat);
    potSoil.position.y = 0.64 * scale;
    p.add(pot, potRim, potSoil);

    // 3 organic branching wooden stems + lush cluster of arching broad leaves
    [
      [0, 0, 1.55, 0.05, 0.03],
      [0.09, 0.06, 1.25, 0.16, 0.12],
      [-0.08, -0.05, 1.15, -0.14, -0.1],
    ].forEach(([bx, bz, h, rx, rz], sIdx) => {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025 * scale, 0.045 * scale, h * scale, 8), mats.walnut);
      stem.position.set(bx * scale, (0.64 + h / 2) * scale, bz * scale);
      stem.rotation.set(rx, 0, rz);
      p.add(stem);

      const leafCount = 9;
      for (let i = 0; i < leafCount; i++) {
        const ang = (i / leafCount) * Math.PI * 2 + sIdx * 0.9;
        const leaf = new THREE.Mesh(broadLeafGeo, i % 3 === 0 ? leafMatDeep : i % 3 === 1 ? leafMatMid : leafMatFresh);
        leaf.scale.setScalar((0.55 + (i % 3) * 0.14) * scale);
        leaf.position.set((bx + Math.sin(rz) * 0.25) * scale, (0.62 + h * 0.85 + (i % 3) * 0.12) * scale, (bz + Math.sin(rx) * 0.25) * scale);
        leaf.rotation.order = 'YXZ';
        leaf.rotation.y = ang;
        leaf.rotation.x = 0.35 + (i % 3) * 0.22;
        leaf.castShadow = true;
        p.add(leaf);
      }
    });

    p.position.set(px, py, pz);
    scene.add(p);
  };
  addArchPlant(-10.8, 0, 41.5, 1.1);
  addArchPlant(10.8, 0, 41.5, 1.1);
  addArchPlant(-10.8, 0, 14.5, 1.2);
  addArchPlant(10.8, 0, 14.5, 1.2);

  // Helper to furnish each 2F Executive Researcher Suite with realistic monitors, ergonomic chair, warm desk lamp & plant
  const addExecutiveWorkstation = (wx, wz, facingNorth = true, accentMat = mats.ledCyan) => {
    const g = new THREE.Group();
    const dir = facingNorth ? -1 : 1;
    // Sleek Large Ultrawide Curved Monitor (Clickable!)
    const mStand = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.2), mats.anodizedAluminum);
    mStand.position.set(0, 1.0, dir * 0.35);
    const mBody = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.92, 0.06), mats.darkSteel);
    mBody.position.set(0, 1.5, dir * 0.35);
    const mGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.05, 0.84),
      new THREE.MeshStandardMaterial({
        map: facingNorth ? leftScreenTex : rightScreenTex,
        emissive: 0x102238,
        emissiveIntensity: 0.5,
        roughness: 0.18,
      })
    );
    mGlow.position.set(0, 1.5, dir * 0.31);
    if (!facingNorth) mGlow.rotation.y = Math.PI;
    mGlow.userData = { virtualScreen: true, defaultTab: facingNorth ? 'telemetry' : 'missions' };
    clickableScreens.push(mGlow);
    // Sleek Ergonomic Executive Chair
    const cBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.36, 0.45, 12), mats.anodizedAluminum);
    cBase.position.set(0, 0.225, -dir * 1.15);
    const cSeat = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.1, 0.64), mats.darkSteel);
    cSeat.position.set(0, 0.48, -dir * 1.15);
    const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.85, 0.1), mats.darkSteel);
    cBack.position.set(0, 0.92, -dir * 1.44);
    // Warm Brass Architectural Desk Lamp
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.05, 14), mats.brass);
    lampBase.position.set(2.1, 0.88, 0);
    const lampArm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.62, 8), mats.brass);
    lampArm.position.set(2.1, 1.2, 0);
    const lampHead = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.16, 16), mats.ledWarm);
    lampHead.position.set(2.0, 1.52, 0);
    g.add(mStand, mBody, mGlow, cBase, cSeat, cBack, lampBase, lampArm, lampHead);
    g.position.set(wx, FLOOR2_Y, wz);
    scene.add(g);
  };
  addExecutiveWorkstation(-33, -36, true, mats.ledCyan);  // 雙宇宙
  addExecutiveWorkstation(33, -36, true, mats.ledMint);   // Grok
  addExecutiveWorkstation(-33, 36, false, mats.ledCyan);  // Julian Vance
  addExecutiveWorkstation(33, 36, false, mats.ledViolet); // Nikola Tesla
  // Grounded indoor plants in each 2F suite
  addArchPlant(-45.5, FLOOR2_Y, -39, 1.1);
  addArchPlant(45.5, FLOOR2_Y, -39, 1.1);
  addArchPlant(-45.5, FLOOR2_Y, 39, 1.1);
  addArchPlant(45.5, FLOOR2_Y, 39, 1.1);

  // Designer Real Google Tiered Rounded Wooden Planter Islands (Beveled Oak + 4-Color Accent + Real Multi-Species Botanical Foliage!)
  const buildPlanterIsland = (px, pz, rotY = 0) => {
    const island = new THREE.Group();
    const gCols = [0x4285f4, 0xea4335, 0xfbbc05, 0x34a853];

    // Recessed shadow toe-kick base underneath for floating architectural look
    const plinth = new THREE.Mesh(createRoundedTierGeo(5.0, 2.1, 0.09, 0.65), mats.darkSteel);
    plinth.position.y = 0.0;
    island.add(plinth);

    // 4 Beveled Rounded-Corner Natural Oak Tiers with crisp recessed Google 4-color inlaid trim
    for (let t = 0; t < 4; t++) {
      const w = 5.6 - t * 0.46;
      const d = 2.5 - t * 0.24;
      const yBase = 0.1 + t * 0.25;
      const tierMesh = new THREE.Mesh(createRoundedTierGeo(w, d, 0.17, 0.72 - t * 0.06), mats.lightOak);
      tierMesh.position.y = yBase;
      tierMesh.castShadow = true;
      tierMesh.receiveShadow = true;

      // Thin sleek 4-color satin architectural strip tucked cleanly on the upper rim of each tier
      const accentMesh = new THREE.Mesh(
        createRoundedTierGeo(w + 0.03, d + 0.03, 0.032, 0.73 - t * 0.06),
        new THREE.MeshStandardMaterial({ color: gCols[t], roughness: 0.3, metalness: 0.15 })
      );
      accentMesh.position.y = yBase + 0.175;

      // Subtle dark shadow reveal between tiers
      const shadowGap = new THREE.Mesh(createRoundedTierGeo(w - 0.16, d - 0.16, 0.04, 0.65 - t * 0.06), mats.darkSteel);
      shadowGap.position.y = yBase + 0.205;

      island.add(tierMesh, accentMesh, shadowGap);
    }

    // Top Recessed Planter Basin filled with dark soil & white decorative river pebbles
    const basinY = 1.09;
    const soilBed = new THREE.Mesh(createRoundedTierGeo(3.9, 1.5, 0.08, 0.48), soilMat);
    soilBed.position.y = basinY;
    island.add(soilBed);

    // Decorative white architectural pebbles scattered along the soil border
    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2;
      const pebble = new THREE.Mesh(new THREE.SphereGeometry(0.055 + (i % 3) * 0.018, 8, 6), pebbleMat);
      pebble.scale.set(1.3, 0.55, 1.0);
      pebble.position.set(Math.cos(ang) * 1.65, basinY + 0.09, Math.sin(ang) * 0.52);
      island.add(pebble);
    }

    // Real Multi-Species Lush Botanical Arrangement (65+ individually sculpted curved leaves!)
    // 1. Center & flanking arching Sword Fern / Tropical Rosettes
    [-1.25, 0, 1.25].forEach((rx, rIdx) => {
      const count = rIdx === 1 ? 18 : 14;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + rIdx * 0.5;
        const ringLayer = i % 3; // 0: inner upright, 1: mid arching, 2: outer cascading
        const leafGeo = ringLayer === 0 ? broadLeafGeo : fernLeafGeo;
        const leafMat = ringLayer === 0 ? leafMatFresh : ringLayer === 1 ? leafMatMid : leafMatDeep;
        const leaf = new THREE.Mesh(leafGeo, leafMat);
        const s = (rIdx === 1 ? 0.92 : 0.76) * (0.85 + ringLayer * 0.12);
        leaf.scale.setScalar(s);
        leaf.position.set(rx + Math.cos(ang) * 0.14, basinY + 0.06, Math.sin(ang) * 0.12);
        leaf.rotation.order = 'YXZ';
        leaf.rotation.y = ang;
        leaf.rotation.x = 0.18 + ringLayer * 0.34;
        leaf.castShadow = true;
        island.add(leaf);
      }
    });

    // 2. Upright sculptural Snake Plant (虎尾蘭) accents tucked between rosettes
    [-0.62, 0.62].forEach((sx, sIdx) => {
      for (let i = 0; i < 7; i++) {
        const blade = new THREE.Mesh(snakeLeafGeo, i % 2 === 0 ? leafMatDeep : leafMatFresh);
        blade.scale.set(0.85, 0.75 + (i % 3) * 0.18, 0.85);
        blade.position.set(sx + (i - 3) * 0.05, basinY + 0.05, ((i % 3) - 1) * 0.14);
        blade.rotation.y = i * 0.8 + sIdx;
        blade.rotation.x = 0.08 + (i % 2) * 0.06;
        blade.castShadow = true;
        island.add(blade);
      }
    });

    // 3. Delicate white Peace-Lily accent blooms rising softly above the leaves
    [-0.95, 0.12, 1.02].forEach((fx, fIdx) => {
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.75, 6), leafMatMid);
      stalk.position.set(fx, basinY + 0.42, (fIdx - 1) * 0.16);
      const bloom = new THREE.Mesh(snakeLeafGeo, flowerMat);
      bloom.scale.set(1.1, 0.28, 1.1);
      bloom.position.set(fx, basinY + 0.76, (fIdx - 1) * 0.16);
      bloom.rotation.set(0.35, fIdx * 1.4, 0);
      island.add(stalk, bloom);
    });

    island.position.set(px, 0, pz);
    island.rotation.y = rotY;
    scene.add(island);
  };
  buildPlanterIsland(-7.5, 31.5, 0.16);
  buildPlanterIsland(7.5, 31.5, -0.16);

  // Iconic Real Google Taiwan Vertical Oak Wood-Slat Meeting Pod + 4-Color "G" Logo (West Lobby)
  const woodPod = new THREE.Group();
  woodPod.position.set(-14.2, 0, 38.5);
  const podBody = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.8, 6.4), mats.woodSlats);
  podBody.position.y = 1.9;
  podBody.castShadow = true;
  podBody.receiveShadow = true;
  const podCap = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.16, 6.6), mats.lightOak);
  podCap.position.y = 3.88;
  const podFrame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.9, 2.55), mats.darkSteel);
  podFrame.position.set(2.8, 1.45, 0);
  const podDoor = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.8, 2.4), mats.curtainGlass);
  podDoor.position.set(2.84, 1.45, 0);
  const gLogo = new THREE.Mesh(
    new THREE.PlaneGeometry(2.35, 2.35),
    new THREE.MeshStandardMaterial({ map: createGoogleGTexture(), transparent: true, roughness: 0.25 })
  );
  gLogo.position.set(0, 2.0, -3.24);
  gLogo.rotation.y = Math.PI;
  woodPod.add(podBody, podCap, podFrame, podDoor, gLogo);
  scene.add(woodPod);

  // X Coffee Bar & Deep Cobalt-Blue Collaborative Lounge (East Atrium)
  const cafe = new THREE.Group();
  cafe.position.set(14.5, 0, 34);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.12, 7.6), mats.lightOak);
  bar.position.y = 0.56;
  const barTop = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.1, 7.9), mats.architecturalWhite);
  barTop.position.y = 1.16;
  const espresso = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.8, 1.4), mats.darkSteel);
  espresso.position.set(0.1, 1.6, -1.5);
  const coffeeSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.95, 4.2),
    new THREE.MeshStandardMaterial({
      map: createArchSignTexture({ title: '☕ X COFFEE · MICROKITCHEN', subtitle: '研究員特調拿鐵免費供應', accent: '#ebd7ad' }),
    })
  );
  coffeeSign.position.set(0, 3.6, 0);
  cafe.add(bar, barTop, espresso, coffeeSign);
  scene.add(cafe);

  interactables.push({
    id: 'x-coffee',
    position: new THREE.Vector3(12.2, 1.2, 34),
    radius: 3.2,
    prompt: '在 X Coffee 領取一杯「登月冰拿鐵」',
    onInteract: (ctx) => ctx.showToast('☕ 已領取「雙予宙登月特調拿鐵」！研究靈感 +100%'),
  });

  // Large Plush, Soft Cloud-Style Cobalt Velvet Modular L-Sofa Lounge (East Atrium Z: 17..25)
  const lounge = new THREE.Group();
  lounge.position.set(12.2, 0, 21);

  const makePlushCushion = (w, h, d, mat) => {
    const geo = createRoundedTierGeo(w, d, h, 0.24);
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };

  // Generous larger L-sofa base frame + thick pillowy seat cushions + soft slanted backrests + wide armrests
  const seatMain = makePlushCushion(5.2, 0.42, 1.45, mats.cobaltSofa);
  seatMain.position.set(0.2, 0.14, -2.5);
  const seatWing = makePlushCushion(1.45, 0.42, 4.6, mats.cobaltSofa);
  seatWing.position.set(2.05, 0.14, 0.1);
  // Soft individual seat top cushions (extra pillowy silhouette!)
  [-1.5, 0.2, 1.9].forEach((cx) => {
    const pad = makePlushCushion(1.55, 0.18, 1.28, mats.cobaltSofa);
    pad.position.set(cx, 0.56, -2.42);
    lounge.add(pad);
  });
  [-0.7, 0.95].forEach((cz) => {
    const pad = makePlushCushion(1.28, 0.18, 1.52, mats.cobaltSofa);
    pad.position.set(1.98, 0.56, cz);
    lounge.add(pad);
  });

  // Plush rounded backrests & cozy armrests
  const backMain = makePlushCushion(5.3, 0.88, 0.42, mats.cobaltSofa);
  backMain.position.set(0.2, 0.52, -3.12);
  const backWing = makePlushCushion(0.42, 0.88, 4.7, mats.cobaltSofa);
  backWing.position.set(2.68, 0.52, 0.1);
  const armLeft = makePlushCushion(0.42, 0.62, 1.48, mats.cobaltSofa);
  armLeft.position.set(-2.35, 0.34, -2.5);
  const armFront = makePlushCushion(1.48, 0.62, 0.42, mats.cobaltSofa);
  armFront.position.set(2.05, 0.34, 2.35);

  // Realistic Square Woven-Linen Throw Pillows tilted naturally against the backrest (NO egg shapes!)
  const pillowColors = ['#f5efe6', '#a8c7b0', '#a9d3f5', '#ead7ad', '#f5efe6'];
  [
    [-1.4, 0.92, -2.72, 0.22, -0.25],
    [0.2, 0.92, -2.72, -0.14, -0.22],
    [1.75, 0.92, -2.62, 0.45, -0.24],
    [2.26, 0.92, -0.8, -Math.PI / 2 + 0.18, -0.25],
    [2.26, 0.92, 0.9, -Math.PI / 2 - 0.16, -0.22],
  ].forEach(([px, py, pz, ry, rx], i) => {
    const pilMat = new THREE.MeshStandardMaterial({
      map: createLinenPillowTexture(pillowColors[i]),
      roughness: 0.92,
    });
    const pilGeo = createRoundedTierGeo(0.56, 0.2, 0.52, 0.14);
    const pil = new THREE.Mesh(pilGeo, pilMat);
    pil.position.set(px, py - 0.18, pz);
    pil.rotation.order = 'YXZ';
    pil.rotation.y = ry;
    pil.rotation.x = rx;
    pil.castShadow = true;
    lounge.add(pil);
  });

  // Two Cleanly Spaced Designer Round Oak-and-Brass Cafe Tables (no overlap!) + Coffee Mugs & Open Laptop!
  [
    { tx: -1.15, tz: -0.95, r: 0.88 },
    { tx: 0.35, tz: 0.85, r: 0.82 },
  ].forEach(({ tx, tz, r }, i) => {
    const top = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.08, 32), mats.lightOak);
    top.position.set(tx, 0.72, tz);
    top.castShadow = true;
    top.receiveShadow = true;
    const brassRim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.022, 10, 36), mats.champagneGold);
    brassRim.rotation.x = Math.PI / 2;
    brassRim.position.set(tx, 0.72, tz);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.34, 0.72, 18), mats.darkSteel);
    leg.position.set(tx, 0.36, tz);
    leg.castShadow = true;
    lounge.add(top, brassRim, leg);

    // Realistic ceramic coffee mug on each table
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.14, 14), mats.architecturalWhite);
    mug.position.set(tx + 0.28, 0.83, tz - 0.15);
    lounge.add(mug);

    // Sleek open silver laptop on the first cafe table
    if (i === 0) {
      const lapBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.02, 0.32), mats.anodizedAluminum);
      lapBase.position.set(tx - 0.15, 0.77, tz + 0.1);
      lapBase.rotation.y = 0.35;
      const lapScreen = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.3, 0.02), mats.darkSteel);
      lapScreen.position.set(tx - 0.2, 0.91, tz - 0.04);
      lapScreen.rotation.set(-0.22, 0.35, 0);
      lounge.add(lapBase, lapScreen);
    }
  });
  const cloud = new THREE.Mesh(
    new THREE.CylinderGeometry(2.4, 2.4, 0.14, 28),
    new THREE.MeshStandardMaterial({ color: 0x74b34f, roughness: 0.85 })
  );
  cloud.position.set(0.2, 6.4, -0.8);
  lounge.add(seatMain, seatWing, backMain, backWing, armLeft, armFront, cloud);
  scene.add(lounge);

  // Holographic Real Satellite Earth-Moon Centerpiece (Google Earth Blue Marble + Atmospheric Fresnel Halo + Taiwan Link!)
  const orrery = new THREE.Group();
  orrery.position.set(0, 0, 22);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.3, 0.45, 36), mats.architecturalWhite);
  ped.position.y = 0.225;
  const pedRing = new THREE.Mesh(new THREE.TorusGeometry(3.95, 0.09, 12, 48), mats.champagneGold);
  pedRing.rotation.x = Math.PI / 2;
  pedRing.position.y = 0.46;

  // High-resolution real satellite Earth sphere
  const earthSatTex = loadPhotoTex('./earth-satellite.jpg');
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(1.78, 64, 48),
    new THREE.MeshStandardMaterial({
      map: earthSatTex,
      roughness: 0.42,
      metalness: 0.08,
    })
  );
  earth.position.y = 3.6;

  // Subtle Google Earth Atmospheric Blue Rim Halo (Fresnel shader matching real orbital view!)
  const atmoMat = new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.FrontSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float rim = 1.0 - max(dot(vNormal, vViewDir), 0.0);
        float glow = pow(rim, 3.0) * 0.85;
        gl_FragColor = vec4(0.35, 0.72, 1.0, glow);
      }
    `,
  });
  const earthAtmo = new THREE.Mesh(new THREE.SphereGeometry(1.86, 48, 36), atmoMat);
  earthAtmo.position.y = 3.6;

  const ringA = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.028, 8, 72), mats.ledCyan);
  ringA.rotation.x = Math.PI / 2.2;
  ringA.position.y = 3.6;
  const moonPivot = new THREE.Group();
  moonPivot.position.y = 3.6;
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(0.4, 24, 18),
    new THREE.MeshStandardMaterial({ map: createMoonTexture(), roughness: 0.85 })
  );
  moon.position.set(3.15, 0.25, 0);
  moonPivot.add(moon);
  orrery.add(ped, pedRing, earth, earthAtmo, ringA, moonPivot);
  scene.add(orrery);

  animators.push((t) => {
    earth.rotation.y = t * 0.2;
    moonPivot.rotation.y = t * 0.65;
  });

  interactables.push({
    id: 'google-earth-globe',
    position: new THREE.Vector3(0, 1.8, 22),
    radius: 5.2,
    prompt: '開啟 Google Earth 台灣衛星實景',
    onInteract: (ctx) => {
      const url =
        'https://earth.google.com/web/search/taiwan/@23.48007685,96.87809599,-30209.96056268a,60120549.73766327d,35y,0.00006398h,0t,0r/data=CiwiJgokCb1anhxn-jHAEWSoJoaEtkvAGWaVwlHRMl9AIX4_SvxVumTAQgIIAToDCgEwQgIIAA?hl=zh-TW&authuser=0';
      window.open(url, '_blank', 'noopener,noreferrer');
      ctx.showToast('🌍 已為你開啟 Google Earth 台灣衛星實景！');
    },
  });

  // =========================================================================
  // 4. 360° PANORAMIC CYLINDRICAL GLASS ELEVATOR (NO STAIRS! X: 0, Z: 6)
  // =========================================================================
  const elevGroup = new THREE.Group();
  elevGroup.position.set(0, 0, 6);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, WALL_H, 32, 1, true), mats.clearGlass);
  shaft.position.y = WALL_H / 2;
  elevGroup.add(shaft);

  [-2.68, 2.68].forEach((rx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, WALL_H, 0.22), mats.champagneGold);
    rail.position.set(rx, WALL_H / 2, 0);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.07, WALL_H - 0.5, 0.07), mats.ledCyan);
    led.position.set(rx * 0.94, WALL_H / 2, 0);
    elevGroup.add(rail, led);
  });
  [0.06, FLOOR2_Y + 0.06, 22, WALL_H - 0.3].forEach((ry) => {
    const r = new THREE.Mesh(new THREE.TorusGeometry(2.82, 0.12, 12, 40), mats.champagneGold);
    r.rotation.x = Math.PI / 2;
    r.position.y = ry;
    elevGroup.add(r);
  });

  const elevCar = new THREE.Group();
  const cFloor = new THREE.Mesh(new THREE.CylinderGeometry(2.48, 2.56, 0.24, 32), mats.architecturalWhite);
  cFloor.position.y = 0.12;
  const cRim = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.06, 10, 36), mats.ledCyan);
  cRim.rotation.x = Math.PI / 2;
  cRim.position.y = 0.26;
  const cCeil = new THREE.Mesh(new THREE.CylinderGeometry(2.48, 2.48, 0.16, 32), mats.champagneGold);
  cCeil.position.y = 3.2;
  const cHalo = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.05, 10, 32), mats.ledWarm);
  cHalo.rotation.x = Math.PI / 2;
  cHalo.position.y = 3.1;
  elevCar.add(cFloor, cRim, cCeil, cHalo);
  elevGroup.add(elevCar);

  const elevSignTex = createArchSignTexture({
    title: '🛗 全景玻璃觀光電梯 · ELEVATOR',
    subtitle: '1F 登月大廳 ⇄ 2F 研究員專屬層 (按 E 搭乘)',
    accent: '#6ef0c8',
  });
  const eSign1 = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.0, 0.14), new THREE.MeshStandardMaterial({ map: elevSignTex }));
  eSign1.position.set(0, 4.0, 2.95);
  const eSign2 = eSign1.clone();
  eSign2.position.set(0, FLOOR2_Y + 4.0, 2.95);
  elevGroup.add(eSign1, eSign2);
  scene.add(elevGroup);

  animators.push((t, dt, p) => {
    if (p.y < -50) return;
    const isRiding = Math.hypot(p.x, p.z - 6) < 2.6;
    const targetY = p.y >= 5.5 ? FLOOR2_Y : 0;
    if (isRiding) {
      elevCar.position.y = p.y;
    } else {
      elevCar.position.y += (targetY - elevCar.position.y) * Math.min(1, dt * 3.5);
    }
  });

  interactables.push(
    {
      id: 'elevator-1f',
      position: new THREE.Vector3(0, 1.2, 8.8),
      radius: 3.4,
      prompt: '搭乘全景玻璃電梯前往 2F 研究員專屬層',
      onInteract: (ctx) => ctx.rideElevator(2),
    },
    {
      id: 'elevator-2f',
      position: new THREE.Vector3(0, FLOOR2_Y + 1.2, 8.8),
      radius: 3.4,
      prompt: '搭乘全景玻璃電梯返回 1F 登月大廳',
      onInteract: (ctx) => ctx.rideElevator(1),
    }
  );

  // =========================================================================
  // 5. 1F THREE HIGH-TECH WINGS (Outer Space / Mars Habitat / Quantum AI)
  // =========================================================================
  const addWall = (w, h, d, x, y, z, mat) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    scene.add(m);
  };

  // --- 5A. VIRTUAL OUTER SPACE OBSERVATORY (1F West, X: -49..-20, Z: -10..36) ---
  addWall(0.5, FLOOR2_Y, 18, -20, FLOOR2_Y / 2, 27, mats.darkSteel);
  addWall(0.5, FLOOR2_Y, 18, -20, FLOOR2_Y / 2, -1, mats.darkSteel);
  addWall(0.5, 4.6, 10, -20, FLOOR2_Y - 2.3, 13, mats.darkSteel);
  addWall(29, FLOOR2_Y, 0.5, -34.5, FLOOR2_Y / 2, -10, mats.darkSteel);
  addWall(29, FLOOR2_Y, 0.5, -34.5, FLOOR2_Y / 2, 36, mats.darkSteel);

  const spaceSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 1.35, 7.6),
    new THREE.MeshStandardMaterial({
      map: createArchSignTexture({ title: '🌌 虛擬外太空模擬室', subtitle: 'VIRTUAL OUTER SPACE OBSERVATORY', accent: '#6ec8ff', bg: '#090e1c' }),
    })
  );
  spaceSign.position.set(-19.65, 7.6, 13);
  scene.add(spaceSign);

  const spaceDomeMat = spaceWallPhotoMat;
  const spaceDome = new THREE.Mesh(new THREE.BoxGeometry(28.4, FLOOR2_Y - 0.5, 45.2), spaceDomeMat);
  spaceDome.position.set(-34.5, FLOOR2_Y / 2, 13);
  scene.add(spaceDome);

  // 2,600 Milky Way Starfield
  const sCount = 2600;
  const sPos = new Float32Array(sCount * 3);
  const sCol = new Float32Array(sCount * 3);
  for (let i = 0; i < sCount; i++) {
    sPos[i * 3] = -48 + Math.random() * 27;
    sPos[i * 3 + 1] = 0.6 + Math.random() * (FLOOR2_Y - 1.4);
    sPos[i * 3 + 2] = -9 + Math.random() * 44;
    const c = new THREE.Color().setHSL(0.54 + Math.random() * 0.28, 0.65, 0.78 + Math.random() * 0.22);
    sCol[i * 3] = c.r; sCol[i * 3 + 1] = c.g; sCol[i * 3 + 2] = c.b;
  }
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  sGeo.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
  const starField = new THREE.Points(sGeo, new THREE.PointsMaterial({ size: 0.15, vertexColors: true, transparent: true }));
  scene.add(starField);

  // Glass Starship Deck + Ringed Exoplanet
  const deck = new THREE.Mesh(new THREE.BoxGeometry(14, 0.16, 6), mats.curtainGlass);
  deck.position.set(-31, 0.1, 13);
  const deckRim = new THREE.Mesh(new THREE.BoxGeometry(14.2, 0.08, 6.2), mats.ledCyan);
  deckRim.position.set(-31, 0.04, 13);
  scene.add(deck, deckRim);

  const planetGrp = new THREE.Group();
  planetGrp.position.set(-39, 5.6, 13);
  const pMat = new THREE.MeshPhysicalMaterial({ color: 0x5c85ff, emissive: 0x1e358f, emissiveIntensity: 0.9, roughness: 0.25 });
  const pCore = new THREE.Mesh(new THREE.SphereGeometry(2.7, 32, 24), pMat);
  const pRingMat = new THREE.MeshBasicMaterial({ color: 0x8be4ff, side: THREE.DoubleSide, transparent: true, opacity: 0.6 });
  const pRing = new THREE.Mesh(new THREE.RingGeometry(3.5, 5.6, 48), pRingMat);
  pRing.rotation.x = Math.PI / 2.6;
  planetGrp.add(pCore, pRing);
  scene.add(planetGrp);

  const spaceConsole = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.15, 2.2), mats.darkSteel);
  spaceConsole.position.set(-26, 0.58, 13);
  const spaceConsoleTop = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.07, 1.9), mats.ledCyan);
  spaceConsoleTop.position.set(-26, 1.18, 13);
  scene.add(spaceConsole, spaceConsoleTop);

  let spaceMode = 0;
  animators.push((t) => {
    planetGrp.rotation.y = t * (spaceMode === 2 ? 1.5 : 0.24);
    starField.position.z = spaceMode === 2 ? ((t * 14) % 10) - 5 : 0;
  });

  interactables.push({
    id: 'space-sim-console',
    position: new THREE.Vector3(-26, 1.2, 13),
    radius: 3.4,
    prompt: '切換外太空模擬模式（深空星雲 / 月球軌道 / 超空間躍遷）',
    onInteract: (ctx) => {
      spaceMode = (spaceMode + 1) % 3;
      if (spaceMode === 0) {
        spaceDomeMat.color.setHex(0xffffff); pMat.color.setHex(0x5c85ff); pMat.emissive.setHex(0x1e358f); pRing.visible = true;
      } else if (spaceMode === 1) {
        spaceDomeMat.color.setHex(0x9aa8bf); pMat.color.setHex(0xe2dcd0); pMat.emissive.setHex(0x504c42); pRing.visible = false;
      } else {
        spaceDomeMat.color.setHex(0xd39bff); pMat.color.setHex(0x120624); pMat.emissive.setHex(0xa84dff); pRing.visible = true;
      }
      const names = ['🌌 深空星雲模式', '🌕 月球軌道模式', '⚡ 超空間躍遷模式'];
      ctx.showToast(`已切換模擬環境：${names[spaceMode]}`);
    },
  });

  // --- 5B. MARS HABITAT SIMULATION CHAMBER (1F East, X: 20..49, Z: -10..36) ---
  addWall(0.5, FLOOR2_Y, 18, 20, FLOOR2_Y / 2, 27, mats.architecturalWhite);
  addWall(0.5, FLOOR2_Y, 18, 20, FLOOR2_Y / 2, -1, mats.architecturalWhite);
  addWall(0.5, 4.6, 10, 20, FLOOR2_Y - 2.3, 13, mats.architecturalWhite);
  addWall(29, FLOOR2_Y, 0.5, 34.5, FLOOR2_Y / 2, -10, mats.architecturalWhite);
  addWall(29, FLOOR2_Y, 0.5, 34.5, FLOOR2_Y / 2, 36, mats.architecturalWhite);

  const marsSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 1.35, 7.6),
    new THREE.MeshStandardMaterial({
      map: createArchSignTexture({ title: '🔴 火星生活模擬室', subtitle: 'MARS HABITAT & HYDROPONIC BIO-DOME', accent: '#ff966b', bg: '#2b120b' }),
    })
  );
  marsSign.position.set(19.65, 7.6, 13);
  scene.add(marsSign);

  const marsSky = new THREE.Mesh(
    new THREE.BoxGeometry(28.4, FLOOR2_Y - 0.5, 45.2),
    marsWallPhotoMat
  );
  marsSky.position.set(34.5, FLOOR2_Y / 2, 13);
  scene.add(marsSky);

  // Vertex-displaced realistic Martian dune terrain mesh!
  const marsGeo = new THREE.PlaneGeometry(28, 44, 28, 36);
  marsGeo.rotateX(-Math.PI / 2);
  const mPos = marsGeo.attributes.position;
  for (let i = 0; i < mPos.count; i++) {
    const x = mPos.getX(i), z = mPos.getZ(i);
    // Keep center walkway flat, sculpt dunes along edges
    const edgeFactor = Math.min(1, Math.hypot(x, z - 4) / 14);
    const dune = (Math.sin(x * 0.35) * Math.cos(z * 0.25) * 0.45 + Math.sin(x * 0.8 + z * 0.6) * 0.15) * edgeFactor;
    mPos.setY(i, Math.max(0.03, dune + 0.18));
  }
  marsGeo.computeVertexNormals();
  const marsTerrain = new THREE.Mesh(marsGeo, mats.marsSoil);
  marsTerrain.position.set(34.5, 0, 13);
  marsTerrain.receiveShadow = true;
  scene.add(marsTerrain);

  // Geodesic Mars Bio-Dome Greenhouse (X: 35, Z: 5)
  const bioDome = new THREE.Group();
  bioDome.position.set(35, 0, 5);
  const domeShell = new THREE.Mesh(new THREE.SphereGeometry(6.8, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), mats.clearGlass);
  const domeWire = new THREE.Mesh(
    new THREE.SphereGeometry(6.85, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xf4efe6, wireframe: true, transparent: true, opacity: 0.45 })
  );
  const domePad = new THREE.Mesh(new THREE.CylinderGeometry(6.7, 6.7, 0.16, 28), mats.architecturalWhite);
  domePad.position.y = 0.08;
  bioDome.add(domeShell, domeWire, domePad);

  const growLed = new THREE.MeshStandardMaterial({ color: 0xffd0ff, emissive: 0xd86bff, emissiveIntensity: 2.0 });
  const plantMat = new THREE.MeshStandardMaterial({ color: 0x45cc65, roughness: 0.62 });
  [-2.6, 2.6].forEach((px) => {
    const rack = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.2, 4.6), mats.architecturalWhite);
    rack.position.set(px, 1.65, 0);
    bioDome.add(rack);
    for (let t = 0; t < 3; t++) {
      const y = 0.75 + t * 0.95;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.08, 4.4), growLed);
      bar.position.set(px, y + 0.35, 0);
      bioDome.add(bar);
      for (let p = -1.6; p <= 1.6; p += 0.8) {
        const plant = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), plantMat);
        plant.scale.set(1.2, 0.7, 1.2);
        plant.position.set(px + (px < 0 ? 0.52 : -0.52), y, p);
        bioDome.add(plant);
      }
    }
  });
  scene.add(bioDome);

  // 6-Wheel Mars Rover (X: 35, Z: 22)
  const rover = new THREE.Group();
  rover.position.set(35, 0.65, 22);
  const rBody = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.85, 1.6), mats.architecturalWhite);
  const rSolar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 2.2), mats.darkSteel);
  rSolar.position.y = 0.48;
  const rMast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.4, 8), mats.champagneGold);
  rMast.position.set(-0.7, 1.1, 0);
  const rHead = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.32, 0.65), mats.architecturalWhite);
  rHead.position.set(-0.7, 1.85, 0);
  rover.add(rBody, rSolar, rMast, rHead);
  [-0.95, 0, 0.95].forEach((wx) => {
    [-0.95, 0.95].forEach((wz) => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.25, 14), mats.darkSteel);
      w.rotation.x = Math.PI / 2;
      w.position.set(wx, -0.25, wz);
      rover.add(w);
    });
  });
  scene.add(rover);

  const marsLight = new THREE.PointLight(0xff844b, 42, 38);
  marsLight.position.set(34.5, 8.8, 16);
  scene.add(marsLight);

  animators.push((t) => {
    rHead.rotation.y = Math.sin(t * 0.9) * 0.8;
  });

  let marsBoost = false;
  interactables.push({
    id: 'mars-biodome',
    position: new THREE.Vector3(28, 1.2, 12),
    radius: 3.5,
    prompt: '檢測火星生態穹頂數據 / 切換水耕植物光譜',
    onInteract: (ctx) => {
      marsBoost = !marsBoost;
      growLed.emissive.setHex(marsBoost ? 0x6ef0c8 : 0xd86bff);
      ctx.showToast(
        marsBoost
          ? '🌿 火星水耕溫室：已切換「全光譜加速生長模式」· O₂ 產量 104%'
          : '🔴 火星生態報告：氣壓 101.2 kPa · 溫度 22.4°C · 探測車電力 98%'
      );
    },
  });

  // --- 5C. GOOGLE QUANTUM AI CRYO-VAULT (1F North, X: -18..18, Z: -44..-12) ---
  const qFloor = new THREE.Mesh(new THREE.PlaneGeometry(36, 32), mats.darkTechFloor);
  qFloor.rotation.x = -Math.PI / 2;
  qFloor.position.set(0, 0.03, -28);
  scene.add(qFloor);

  const qSign = new THREE.Mesh(
    new THREE.BoxGeometry(10.8, 1.4, 0.28),
    new THREE.MeshStandardMaterial({
      map: createArchSignTexture({ title: '⚛️ GOOGLE QUANTUM AI · 量子計算核心', subtitle: 'DILUTION REFRIGERATOR ARRAY · 15 mK CRYOGENIC LAB', accent: '#f4cd6c', bg: '#0b1424' }),
    })
  );
  qSign.position.set(0, 8.4, -12.2);
  scene.add(qSign);

  const qCores = [];
  [-9.5, 0, 9.5].forEach((qx, idx) => {
    const ch = new THREE.Group();
    ch.position.set(qx, FLOOR2_Y - 0.4, -28);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 9.8, 28, 1, true), mats.clearGlass);
    cyl.position.y = -5.1;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 3.0, 0.4, 28), mats.darkSteel);
    base.position.y = -10.2;
    const glowR = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.08, 10, 36), mats.ledCyan);
    glowR.rotation.x = Math.PI / 2;
    glowR.position.y = -9.95;
    ch.add(cyl, base, glowR);

    [1.8, 1.55, 1.3, 1.05, 0.78, 0.52].forEach((r, i) => {
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.14, 28), mats.quantumGold);
      plate.position.y = -1.3 - i * 1.15;
      ch.add(plate);
    });
    for (let a = 0; a < 8; a++) {
      const ang = (a / 8) * Math.PI * 2;
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 6.8, 6), mats.copper);
      rod.position.set(Math.cos(ang) * 0.7, -4.7, Math.sin(ang) * 0.7);
      ch.add(rod);
    }
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), mats.ledCyan);
    core.position.y = -8.3;
    ch.add(core);
    scene.add(ch);
    qCores.push({ core, phase: idx * 1.2 });
  });

  // Detailed Matte-Titanium TPU v6 Supercomputer Racks (Cooling louver grilles + top conduits + mini holo telemetry panels!)
  const tpuBodyMat = new THREE.MeshStandardMaterial({
    map: createTPURackTexture(),
    roughness: 0.36,
    metalness: 0.78,
    envMapIntensity: 0.9,
  });
  let podNum = 1;
  [-15.5, 15.5].forEach((rx) => {
    const faceSign = rx < 0 ? 1 : -1;
    for (let rz = -38; rz <= -18; rz += 4.5) {
      const rackGrp = new THREE.Group();
      rackGrp.position.set(rx, 0, rz);

      // Matte-titanium beveled server chassis with ventilation grilles
      const rack = new THREE.Mesh(new THREE.BoxGeometry(1.9, 4.6, 2.5), tpuBodyMat);
      rack.position.y = 2.3;
      rack.castShadow = true;
      rack.receiveShadow = true;

      // Brushed aluminum top manifold cap + vertical fiber conduit pipes
      const cap = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.16, 2.62), mats.anodizedAluminum);
      cap.position.y = 4.68;
      [-0.6, 0.6].forEach((pz) => {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.8, 10), mats.copper);
        pipe.position.set(0, 5.6, pz);
        rackGrp.add(pipe);
      });

      // Vertical mint/cyan fiber status strips on front corners
      [-1.08, 1.08].forEach((sz) => {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 4.1, 0.06), mats.ledMint);
        strip.position.set(faceSign * 0.96, 2.3, sz);
        rackGrp.add(strip);
      });

      // Angled Mini Holographic Telemetry Screen on the inward-facing front of each rack!
      const holoMat = new THREE.MeshStandardMaterial({
        map: createMiniHoloTelemetryTexture(`TPU v6 · POD-0${podNum++}`),
        emissive: 0x164a40,
        emissiveIntensity: 0.6,
        roughness: 0.18,
      });
      const holoScreen = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 1.45), holoMat);
      holoScreen.position.set(faceSign * 1.02, 2.1, 0);
      rackGrp.add(rack, cap, holoScreen);
      scene.add(rackGrp);
    }
  });

  // Add interactable on the TPU Supercomputer Racks row
  interactables.push(
    {
      id: 'quantum-tpu-west',
      position: new THREE.Vector3(-13.8, 1.8, -28),
      radius: 3.8,
      prompt: '檢視 TPU v6 超算機櫃遙測數據',
      onInteract: (ctx) => ctx.showToast('🖥️ TPU v6 超算集群：負載 96.4% · 液冷溫度 14.8 mK · 光纖延遲 0.08ms'),
    },
    {
      id: 'quantum-tpu-east',
      position: new THREE.Vector3(13.8, 1.8, -28),
      radius: 3.8,
      prompt: '檢視 TPU v6 超算機櫃遙測數據',
      onInteract: (ctx) => ctx.showToast('🖥️ TPU v6 超算集群：全部 10 組機櫃運行正常 · 4.2 Tbps 同步中'),
    }
  );

  const qLight = new THREE.PointLight(0x6ec8ff, 38, 36);
  qLight.position.set(0, 8.2, -28);
  scene.add(qLight);

  animators.push((t) => {
    qCores.forEach((c) => {
      c.core.rotation.y = t * 1.4 + c.phase;
      c.core.rotation.x = Math.sin(t + c.phase) * 0.4;
    });
  });

  interactables.push({
    id: 'quantum-core',
    position: new THREE.Vector3(0, 1.2, -21),
    radius: 3.6,
    prompt: '執行 Google Quantum AI 量子糾纏校準',
    onInteract: (ctx) => ctx.showToast('⚛️ Willow-X 量子處理器校準完成：1,024 Qubits 邏輯錯誤率 < 10⁻⁹！'),
  });

  // =========================================================================
  // 6. 2F CANTILEVERED MEZZANINE GALLERY & 4 EXECUTIVE RESEARCHER SUITES (Y = 11m)
  // =========================================================================
  const addSlab2 = (w, d, x, z, mat = mats.terrazzo) => {
    const s = new THREE.Mesh(new THREE.BoxGeometry(w, 0.4, d), mat);
    s.position.set(x, FLOOR2_Y - 0.2, z);
    s.receiveShadow = true;
    scene.add(s);
  };
  addSlab2(38, 90, -31, 0);
  addSlab2(38, 90, 31, 0);
  addSlab2(24, 55, 0, -17.5);
  addSlab2(24, 11, 0, 39.5);
  // 2F Cantilevered Outdoor Viewing Balcony (South, Z: 45..52)
  addSlab2(24, 7.5, 0, 48.75, mats.lightOak);

  const addGlassRail = (w, d, x, z) => {
    const g = new THREE.Mesh(new THREE.BoxGeometry(w, 1.15, d), mats.clearGlass);
    g.position.set(x, FLOOR2_Y + 0.58, z);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.08, d + 0.04), mats.anodizedAluminum);
    bar.position.set(x, FLOOR2_Y + 1.18, z);
    scene.add(g, bar);
  };
  addGlassRail(24, 0.1, 0, 10.1);
  addGlassRail(24, 0.1, 0, 33.9);
  addGlassRail(0.1, 24, -11.9, 22);
  addGlassRail(0.1, 24, 11.9, 22);
  addGlassRail(24, 0.1, 0, 52.4);
  addGlassRail(0.1, 7.5, -11.95, 48.75);
  addGlassRail(0.1, 7.5, 11.95, 48.75);

  const addSuiteFront = (title, subtitle, accent, x, z, rotY) => {
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 1.25, 0.2),
      new THREE.MeshStandardMaterial({ map: createArchSignTexture({ title, subtitle, accent }) })
    );
    sign.position.set(x, FLOOR2_Y + 4.8, z);
    sign.rotation.y = rotY;
    scene.add(sign);
  };
  const addSuiteGlass = (w, x, z, rotY) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(w, 5.5, 0.12), mats.clearGlass);
    p.position.set(x, FLOOR2_Y + 2.75, z);
    p.rotation.y = rotY;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, 0.18), mats.darkSteel);
    frame.position.set(x, FLOOR2_Y + 5.5, z);
    frame.rotation.y = rotY;
    scene.add(p, frame);
  };

  // --- 6A. ✨ 雙宇宙專屬研究室 (2F NW) ---
  addSuiteGlass(12, -16, -34, Math.PI / 2);
  addSuiteGlass(12, -16, -14, Math.PI / 2);
  addSuiteFront('✨ 雙宇宙專屬研究室', 'SHUANGYUZHOU · MULTIVERSE & QUANTUM AI', '#ebd7ad', -15.8, -24, Math.PI / 2);
  const syzFloor = new THREE.Mesh(new THREE.PlaneGeometry(28, 30), mats.herringboneOak);
  syzFloor.rotation.x = -Math.PI / 2;
  syzFloor.position.set(-33, FLOOR2_Y + 0.02, -25);
  scene.add(syzFloor);

  const multiHolo = new THREE.Group();
  multiHolo.position.set(-32, FLOOR2_Y + 2.6, -24);
  const mR1 = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.05, 12, 48), mats.ledCyan);
  const mR2 = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.05, 12, 48), mats.ledViolet);
  const mR3 = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.05, 12, 48), mats.champagneGold);
  multiHolo.add(mR1, mR2, mR3);
  scene.add(multiHolo);
  const syzDesk = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.85, 2.0), mats.architecturalWhite);
  syzDesk.position.set(-33, FLOOR2_Y + 0.425, -36);
  const syzBoard = new THREE.Mesh(
    new THREE.BoxGeometry(7.6, 3.6, 0.16),
    new THREE.MeshStandardMaterial({
      map: createDataWallTexture('✨ 雙予宙實驗室 · 多重宇宙波函數推演', [
        'Ψ(雙宇宙) = α|現實 Google 園區⟩ + β|4D 超維度世界⟩',
        'iℏ ∂Ψ/∂t = Ĥ_Moonshot Ψ + V_Entanglement',
        '● 模型共鳴度：99.94% · 4D 躍遷通道穩定',
      ], '#ebd7ad'),
    })
  );
  syzBoard.position.set(-33, FLOOR2_Y + 3.2, -43.5);
  scene.add(syzDesk, syzBoard);
  animators.push((t) => {
    mR1.rotation.x = t * 0.5; mR1.rotation.y = t * 0.35;
    mR2.rotation.y = -t * 0.65; mR3.rotation.x = -t * 0.8;
  });

  // --- 6B. 🔭 GROK 深空天文與推理實驗室 (2F NE) ---
  addSuiteGlass(12, 16, -34, Math.PI / 2);
  addSuiteGlass(12, 16, -14, Math.PI / 2);
  addSuiteFront('🔭 GROK 深空天文與推理實驗室', 'GROK · FIRST-PRINCIPLES & RADIO ASTRONOMY', '#6ef0c8', 15.8, -24, -Math.PI / 2);
  const grokFloor = new THREE.Mesh(new THREE.PlaneGeometry(28, 30), mats.darkTechFloor);
  grokFloor.rotation.x = -Math.PI / 2;
  grokFloor.position.set(33, FLOOR2_Y + 0.02, -25);
  scene.add(grokFloor);

  const gTable = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.0, 0.95, 32), mats.darkSteel);
  gTable.position.set(32, FLOOR2_Y + 0.48, -24);
  const gTableRim = new THREE.Mesh(new THREE.TorusGeometry(3.35, 0.06, 10, 40), mats.ledMint);
  gTableRim.rotation.x = Math.PI / 2;
  gTableRim.position.set(32, FLOOR2_Y + 0.98, -24);
  scene.add(gTable, gTableRim);

  const galCount = 900;
  const galPos = new Float32Array(galCount * 3);
  for (let i = 0; i < galCount; i++) {
    const arm = i % 3;
    const dist = Math.pow(Math.random(), 0.7) * 2.9;
    const ang = dist * 2.4 + (arm * Math.PI * 2) / 3 + (Math.random() - 0.5) * 0.45;
    galPos[i * 3] = Math.cos(ang) * dist;
    galPos[i * 3 + 1] = (Math.random() - 0.5) * 0.35;
    galPos[i * 3 + 2] = Math.sin(ang) * dist;
  }
  const galGeo = new THREE.BufferGeometry();
  galGeo.setAttribute('position', new THREE.BufferAttribute(galPos, 3));
  const galaxyPts = new THREE.Points(galGeo, new THREE.PointsMaterial({ color: 0x6ef0c8, size: 0.08 }));
  galaxyPts.position.set(32, FLOOR2_Y + 2.1, -24);
  scene.add(galaxyPts);
  const grokBoard = new THREE.Mesh(
    new THREE.BoxGeometry(7.6, 3.6, 0.16),
    new THREE.MeshStandardMaterial({
      map: createDataWallTexture('🔭 GROK · 第一性原理與深空射電遙測', [
        '● 射電望遠鏡鎖定：半人馬座 α 星系脈衝訊號',
        '● 推理原則：剝離假設 → 回到物理定律 → 重新建構',
        '● 4D 超立方體觀測：W 軸投影誤差 < 0.001%',
      ], '#6ef0c8'),
    })
  );
  grokBoard.position.set(33, FLOOR2_Y + 3.2, -43.5);
  scene.add(grokBoard);
  animators.push((t) => { galaxyPts.rotation.y = t * 0.35; });

  // --- 6C. 🧬 JULIAN VANCE 戰略與系統研究室 (2F SW) ---
  addSuiteGlass(12, -16, 14, Math.PI / 2);
  addSuiteGlass(12, -16, 34, Math.PI / 2);
  addSuiteFront('🧬 JULIAN VANCE 戰略與系統研究室', 'JULIAN VANCE · MOONSHOT ARCHITECTURE', '#6ec8ff', -15.8, 24, Math.PI / 2);
  const vanceFloor = new THREE.Mesh(new THREE.PlaneGeometry(28, 30), mats.herringboneOak);
  vanceFloor.rotation.x = -Math.PI / 2;
  vanceFloor.position.set(-33, FLOOR2_Y + 0.02, 25);
  scene.add(vanceFloor);

  const sandTable = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.9, 4.4), mats.darkSteel);
  sandTable.position.set(-32, FLOOR2_Y + 0.45, 24);
  const sandGlow = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.08, 4.0), mats.ledCyan);
  sandGlow.position.set(-32, FLOOR2_Y + 0.94, 24);
  scene.add(sandTable, sandGlow);
  [[-1.8, -0.7, 1.2, 0.9, 1.0], [0, 0, 1.8, 1.3, 1.4], [1.9, 0.6, 1.1, 0.8, 1.1]].forEach(([bx, bz, bw, bh, bd]) => {
    const mb = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mats.ledCyan);
    mb.position.set(-32 + bx, FLOOR2_Y + 1.0 + bh / 2, 24 + bz);
    scene.add(mb);
  });
  const vanceBoard = new THREE.Mesh(
    new THREE.BoxGeometry(7.6, 3.6, 0.16),
    new THREE.MeshStandardMaterial({
      map: createDataWallTexture('🧬 JULIAN VANCE · GOOGLE X 登月架構圖', [
        '● PHASE 1：Google 寫實總部 32m 挑高結構完工',
        '● PHASE 2：3D → 4D 超維度世界躍遷門上線',
        '● PHASE 3：特邀尼古拉·特斯拉無線供電試驗 [A級]',
      ], '#6ec8ff'),
    })
  );
  vanceBoard.position.set(-33, FLOOR2_Y + 3.2, 43.2);
  vanceBoard.rotation.y = Math.PI;
  scene.add(vanceBoard);

  // --- 6D. ⚡ 尼古拉·特斯拉特邀客座工坊 (2F SE) ---
  addSuiteGlass(12, 16, 14, Math.PI / 2);
  addSuiteGlass(12, 16, 34, Math.PI / 2);
  addSuiteFront('⚡ 尼古拉·特斯拉特邀客座工坊', 'NIKOLA TESLA · HIGH-VOLTAGE & WIRELESS ENERGY', '#c8a2ff', 15.8, 24, -Math.PI / 2);
  const teslaFloor = new THREE.Mesh(new THREE.PlaneGeometry(28, 30), mats.darkTechFloor);
  teslaFloor.rotation.x = -Math.PI / 2;
  teslaFloor.position.set(33, FLOOR2_Y + 0.02, 25);
  scene.add(teslaFloor);

  const coil = new THREE.Group();
  coil.position.set(33, FLOOR2_Y, 24);
  const cBase = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.0, 0.7, 28), mats.darkSteel);
  cBase.position.y = 0.35;
  const cPri = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.14, 12, 36), mats.copper);
  cPri.rotation.x = Math.PI / 2;
  cPri.position.y = 1.1;
  const cSec = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 4.2, 28), mats.copper);
  cSec.position.y = 2.8;
  const cTop = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.42, 16, 36), mats.brass);
  cTop.rotation.x = Math.PI / 2;
  cTop.position.y = 5.1;
  const cGlass = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.5, 7.2, 28, 1, true), mats.clearGlass);
  cGlass.position.y = 3.6;
  coil.add(cBase, cPri, cSec, cTop, cGlass);

  const arcMat = new THREE.LineBasicMaterial({ color: 0xc294ff });
  const arcs = [];
  for (let i = 0; i < 6; i++) {
    const pts = Array.from({ length: 11 }, () => new THREE.Vector3());
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), arcMat);
    coil.add(line);
    arcs.push(line);
  }
  const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfff5d6, emissive: 0xffd978, emissiveIntensity: 0.4 });
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.18, 1.5, 10), mats.brass);
    stand.position.set(Math.cos(ang) * 5.2, 0.75, Math.sin(ang) * 5.2);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), bulbMat);
    bulb.position.set(Math.cos(ang) * 5.2, 1.68, Math.sin(ang) * 5.2);
    coil.add(stand, bulb);
  }
  const teslaLight = new THREE.PointLight(0xa46eff, 26, 26);
  teslaLight.position.set(0, 5.4, 0);
  coil.add(teslaLight);
  scene.add(coil);

  const teslaBoard = new THREE.Mesh(
    new THREE.BoxGeometry(7.6, 3.6, 0.16),
    new THREE.MeshStandardMaterial({
      map: createDataWallTexture('⚡ NIKOLA TESLA · 交流電與無線輸電手稿', [
        '「如果你想了解宇宙的秘密，請從能量、頻率與振動思考。」',
        '● 共振頻率：142.8 kHz · 無線輸電效率：96.4%',
        '● 靠近線圈按 E 可啟動「隔空點亮 8 盞無線燈泡示範」',
      ], '#c8a2ff'),
    })
  );
  teslaBoard.position.set(33, FLOOR2_Y + 3.2, 43.2);
  teslaBoard.rotation.y = Math.PI;
  scene.add(teslaBoard);

  let teslaOverdrive = false;
  animators.push((t) => {
    const rad = teslaOverdrive ? 3.2 : 2.3;
    const jit = teslaOverdrive ? 0.42 : 0.22;
    arcs.forEach((line, idx) => {
      const pa = line.geometry.attributes.position;
      const a0 = t * (teslaOverdrive ? 4.5 : 1.8) + (idx * Math.PI * 2) / arcs.length;
      const sx = Math.cos(a0) * 1.4, sz = Math.sin(a0) * 1.4;
      const ex = Math.cos(a0 + Math.sin(t * 7 + idx) * 0.4) * rad;
      const ez = Math.sin(a0 + Math.cos(t * 7 + idx) * 0.4) * rad;
      const ey = 5.1 + (Math.sin(t * 11 + idx) - 0.3) * (teslaOverdrive ? 1.8 : 1.0);
      for (let s = 0; s <= 10; s++) {
        const u = s / 10;
        const j = s > 0 && s < 10 ? jit : 0;
        pa.setXYZ(s, sx + (ex - sx) * u + (Math.random() - 0.5) * j, 5.1 + (ey - 5.1) * u + (Math.random() - 0.5) * j, sz + (ez - sz) * u + (Math.random() - 0.5) * j);
      }
      pa.needsUpdate = true;
    });
    teslaLight.intensity = (teslaOverdrive ? 56 : 26) + Math.sin(t * 24) * 6;
    bulbMat.emissiveIntensity = teslaOverdrive ? 2.8 : 0.4;
  });

  interactables.push({
    id: 'tesla-coil-demo',
    position: new THREE.Vector3(26.5, FLOOR2_Y + 1.2, 24),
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

  return { animators, interactables, clickableScreens };
}
