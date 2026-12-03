import * as THREE from 'three';
import { createSignTexture } from '../materials.js';

export const WORLD_4D_Y = -120;

// Helper to build a true mathematical 4D Tesseract (16 vertices, 32 XOR edges)
function createTesseractObject({ scale = 16, edgeColor = 0x52f2ff, nodeColor = 0xe8b5ff, nodeRadius = 0.28 }) {
  const group = new THREE.Group();

  const vertices4D = [];
  for (let i = 0; i < 16; i++) {
    vertices4D.push(
      new THREE.Vector4(
        i & 1 ? 1 : -1,
        i & 2 ? 1 : -1,
        i & 4 ? 1 : -1,
        i & 8 ? 1 : -1
      )
    );
  }

  const edgeIndices = [];
  for (let i = 0; i < 16; i++) {
    for (let axis = 0; axis < 4; axis++) {
      const j = i ^ (1 << axis);
      if (i < j) edgeIndices.push([i, j]);
    }
  }

  const linePositions = new Float32Array(edgeIndices.length * 2 * 3);
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
  const lineMat = new THREE.LineBasicMaterial({
    color: edgeColor,
    transparent: true,
    opacity: 0.88,
  });
  const lines = new THREE.LineSegments(lineGeo, lineMat);
  group.add(lines);

  const nodeGeo = new THREE.SphereGeometry(nodeRadius, 14, 12);
  const nodeMat = new THREE.MeshStandardMaterial({
    color: nodeColor,
    emissive: nodeColor,
    emissiveIntensity: 1.6,
    roughness: 0.15,
  });
  const nodes = vertices4D.map(() => {
    const m = new THREE.Mesh(nodeGeo, nodeMat);
    group.add(m);
    return m;
  });

  const projected = vertices4D.map(() => new THREE.Vector3());

  function update(t, wOffset = 0, rotSpeed = 1.0) {
    const aXW = t * 0.42 * rotSpeed + wOffset * 0.65;
    const aYW = t * 0.29 * rotSpeed;
    const aZW = t * 0.35 * rotSpeed - wOffset * 0.4;

    const cXW = Math.cos(aXW), sXW = Math.sin(aXW);
    const cYW = Math.cos(aYW), sYW = Math.sin(aYW);
    const cZW = Math.cos(aZW), sZW = Math.sin(aZW);

    for (let i = 0; i < 16; i++) {
      const v = vertices4D[i];
      let x = v.x, y = v.y, z = v.z, w = v.w;

      // Rotate in XW plane
      let nx = x * cXW - w * sXW;
      let nw = x * sXW + w * cXW;
      x = nx; w = nw;

      // Rotate in YW plane
      let ny = y * cYW - w * sYW;
      nw = y * sYW + w * cYW;
      y = ny; w = nw;

      // Rotate in ZW plane
      let nz = z * cZW - w * sZW;
      nw = z * sZW + w * cZW;
      z = nz; w = nw;

      // 4D -> 3D perspective projection driven by W-distance
      const wDist = 3.1 - w * 0.72;
      const pScale = scale / Math.max(0.9, wDist);
      projected[i].set(x * pScale, y * pScale, z * pScale);
      nodes[i].position.copy(projected[i]);
      const nScale = THREE.MathUtils.clamp(1.4 / wDist, 0.45, 1.5);
      nodes[i].scale.setScalar(nScale);
    }

    let idx = 0;
    for (let e = 0; e < edgeIndices.length; e++) {
      const a = projected[edgeIndices[e][0]];
      const b = projected[edgeIndices[e][1]];
      linePositions[idx++] = a.x;
      linePositions[idx++] = a.y;
      linePositions[idx++] = a.z;
      linePositions[idx++] = b.x;
      linePositions[idx++] = b.y;
      linePositions[idx++] = b.z;
    }
    lineGeo.attributes.position.needsUpdate = true;
  }

  return { group, update };
}

// Helper to build a 4D 16-Cell (Hyperoctahedron / Orthoplex: 8 vertices, 24 edges)
function create16CellObject(scale = 5.5) {
  const group = new THREE.Group();
  const verts = [
    new THREE.Vector4(1, 0, 0, 0), new THREE.Vector4(-1, 0, 0, 0),
    new THREE.Vector4(0, 1, 0, 0), new THREE.Vector4(0, -1, 0, 0),
    new THREE.Vector4(0, 0, 1, 0), new THREE.Vector4(0, 0, -1, 0),
    new THREE.Vector4(0, 0, 0, 1), new THREE.Vector4(0, 0, 0, -1),
  ];
  const edges = [];
  for (let i = 0; i < 8; i++) {
    for (let j = i + 1; j < 8; j++) {
      // Connect all non-opposite vertices
      if (Math.floor(i / 2) !== Math.floor(j / 2)) edges.push([i, j]);
    }
  }
  const posArr = new Float32Array(edges.length * 2 * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
  const lines = new THREE.LineSegments(
    geo,
    new THREE.LineBasicMaterial({ color: 0xffc86b, transparent: true, opacity: 0.9 })
  );
  group.add(lines);

  const proj = verts.map(() => new THREE.Vector3());
  function update(t, wOffset = 0) {
    const a = t * 0.55 + wOffset * 0.8;
    const b = t * 0.37;
    const ca = Math.cos(a), sa = Math.sin(a);
    const cb = Math.cos(b), sb = Math.sin(b);
    for (let i = 0; i < 8; i++) {
      const v = verts[i];
      let x = v.x * ca - v.w * sa;
      let w = v.x * sa + v.w * ca;
      let y = v.y * cb - v.z * sb;
      let z = v.y * sb + v.z * cb;
      const d = 2.6 - w * 0.7;
      const s = scale / Math.max(0.8, d);
      proj[i].set(x * s, y * s, z * s);
    }
    let k = 0;
    for (const [i, j] of edges) {
      posArr[k++] = proj[i].x; posArr[k++] = proj[i].y; posArr[k++] = proj[i].z;
      posArr[k++] = proj[j].x; posArr[k++] = proj[j].y; posArr[k++] = proj[j].z;
    }
    geo.attributes.position.needsUpdate = true;
  }
  return { group, update };
}

export function buildWorld4D(scene, mats) {
  const animators = [];
  const interactables = [];

  // Shared reactive 4th-Dimension W-axis state
  const state4D = {
    wCoord: 0.0, // Range: -2.5 to +2.5
    autoDrift: false,
  };

  // =========================================================================
  // A. 3D -> 4D DIMENSIONAL GATEWAY INSIDE 1F GOOGLE X ATRIUM (X: -12.5, Z: 22)
  // =========================================================================
  const gate3D = new THREE.Group();
  gate3D.position.set(-12.5, 0, 22);
  gate3D.rotation.y = Math.PI / 2;

  const portalArch = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.18, 16, 48), mats.champagneGold);
  portalArch.position.y = 2.8;
  const portalInnerRing = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.06, 12, 48), mats.glowViolet);
  portalInnerRing.position.y = 2.8;

  // Shimmering 4D Event Horizon Shader Disc
  const vortexMat = new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0) discard;
        float ang = atan(p.y, p.x);
        float spiral = sin(ang * 5.0 - uTime * 3.5 + r * 12.0) * 0.5 + 0.5;
        vec3 colA = vec3(0.28, 0.85, 1.0);
        vec3 colB = vec3(0.68, 0.35, 1.0);
        vec3 colC = vec3(0.95, 0.82, 0.55);
        vec3 col = mix(colA, colB, spiral);
        col = mix(col, colC, smoothstep(0.65, 1.0, r));
        float alpha = (0.45 + 0.45 * spiral) * (1.0 - smoothstep(0.88, 1.0, r));
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
  const portalDisc = new THREE.Mesh(new THREE.CircleGeometry(2.32, 40), vortexMat);
  portalDisc.position.y = 2.8;

  // Mini rotating 4D Tesseract hovering in front of the 3D gateway
  const gateTesseract = createTesseractObject({ scale: 1.5, edgeColor: 0x7df9ff, nodeColor: 0xffc86b, nodeRadius: 0.07 });
  gateTesseract.group.position.set(0, 2.8, 0.2);

  // Gateway Signage
  const gateSignTex = createSignTexture({
    width: 768,
    height: 192,
    bg: '#110d24',
    borderColor: '#b88cff',
    title: '🌀 4D 超維度世界躍遷門',
    subtitle: 'ENTER THE 4TH DIMENSION · 3D → 4D PORTAL',
    titleColor: '#f5efe6',
    subtitleColor: '#7df9ff',
    fontSize: 44,
    subFontSize: 22,
  });
  const gateSign = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 1.1, 0.16),
    new THREE.MeshStandardMaterial({ map: gateSignTex })
  );
  gateSign.position.set(0, 6.2, 0);

  gate3D.add(portalArch, portalInnerRing, portalDisc, gateTesseract.group, gateSign);
  scene.add(gate3D);

  interactables.push({
    id: 'portal-to-4d',
    position: new THREE.Vector3(-12.5, 1.5, 22),
    radius: 3.8,
    prompt: '穿越維度之門：從 3D 世界步入「4D 超維度世界」',
    onInteract: (ctx) => ctx.enter4DWorld(),
  });

  // =========================================================================
  // B. THE 4D HYPER-WORLD REALM (Located at Y = WORLD_4D_Y = -120)
  // =========================================================================
  const realm = new THREE.Group();
  realm.position.set(0, WORLD_4D_Y, 0);

  // 1. Immersive 4D Iridescent Space-Time Horizon Sky Sphere
  const sky4DMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: {
      uTime: { value: 0 },
      uW: { value: 0 },
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uW;
      varying vec3 vDir;
      void main() {
        float h = vDir.y;
        float wave = sin(vDir.x * 6.0 + uTime * 0.4 + uW * 1.5) * cos(vDir.z * 6.0 - uTime * 0.3);
        vec3 deep = vec3(0.03, 0.04, 0.11);
        vec3 aurora1 = vec3(0.14, 0.42, 0.68);
        vec3 aurora2 = vec3(0.45, 0.16, 0.65);
        vec3 col = mix(deep, mix(aurora1, aurora2, 0.5 + 0.5 * sin(uW + wave)), smoothstep(-0.2, 0.7, abs(wave)) * 0.55);
        col += vec3(0.05, 0.08, 0.15) * (1.0 - abs(h));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const sky4D = new THREE.Mesh(new THREE.SphereGeometry(130, 32, 24), sky4DMat);
  realm.add(sky4D);

  // 2. Walkable Crystalline Hyper-Plaza & Radial Bridges
  const plaza = new THREE.Mesh(
    new THREE.CylinderGeometry(28, 30, 0.4, 48),
    new THREE.MeshStandardMaterial({
      color: 0x0d1528,
      roughness: 0.12,
      metalness: 0.75,
      transparent: true,
      opacity: 0.88,
    })
  );
  plaza.position.y = -0.2;
  realm.add(plaza);

  const grid4D = new THREE.PolarGridHelper(28, 16, 8, 64, 0x52f2ff, 0x8f6bff);
  grid4D.position.y = 0.03;
  realm.add(grid4D);

  // 3. MONUMENTAL 4D TESSERACT CATHEDRAL surrounding the player!
  const cathedralTesseract = createTesseractObject({
    scale: 18,
    edgeColor: 0x52f2ff,
    nodeColor: 0xffd27a,
    nodeRadius: 0.42,
  });
  cathedralTesseract.group.position.set(0, 12, 0);
  realm.add(cathedralTesseract.group);

  // Inner nested golden Tesseract spinning counter-phase
  const innerTesseract = createTesseractObject({
    scale: 7.5,
    edgeColor: 0xffc86b,
    nodeColor: 0x6ef0c8,
    nodeRadius: 0.22,
  });
  innerTesseract.group.position.set(0, 9.5, 0);
  realm.add(innerTesseract.group);

  // 4. Floating 4D 16-Cell (Hyperoctahedron) on the North Altar
  const orthoplex = create16CellObject(5.2);
  orthoplex.group.position.set(0, 6.5, -18);
  realm.add(orthoplex.group);

  // 5. 12 REAL 4D HYPERSPHERE CROSS-SECTIONS (r3 = sqrt(R4^2 - (W - w0)^2))
  // As you slide W (Q / R keys or HUD slider), spheres materialize from nothing, peak, and vanish!
  const hyperSpheres = [];
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const dist = 13 + (i % 3) * 4.5;
    const w0 = -2.2 + (i / 11) * 4.4; // Spread across the 4th dimension W!
    const R4 = 1.35 + (i % 3) * 0.35;
    const hue = (i / 12) * 0.75 + 0.45;
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color().setHSL(hue % 1, 0.85, 0.62),
      emissive: new THREE.Color().setHSL(hue % 1, 0.9, 0.35),
      emissiveIntensity: 0.9,
      roughness: 0.08,
      metalness: 0.25,
      transparent: true,
      opacity: 0.86,
    });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 22), mat);
    const baseY = 2.6 + (i % 4) * 1.4;
    mesh.position.set(Math.cos(ang) * dist, baseY, Math.sin(ang) * dist);
    realm.add(mesh);
    hyperSpheres.push({ mesh, w0, R4, baseY, phase: i * 0.7 });
  }

  // 6. 4D Starlight Dust Field
  const dustCount = 1600;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const r = 10 + Math.random() * 80;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    dustPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    dustPos[i * 3 + 1] = r * Math.cos(phi) * 0.5 + 10;
    dustPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustField = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({ color: 0x9ae8ff, size: 0.22, transparent: true, opacity: 0.8 })
  );
  realm.add(dustField);

  // 7. 4D Temporal Echo Trail (luminous space-time afterimages following the 3D character inside 4D!)
  const echoMeshes = [];
  for (let i = 0; i < 6; i++) {
    const echo = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.28, 1.0, 6, 12),
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x6ef0c8 : 0xb88cff,
        transparent: true,
        opacity: 0.38 - i * 0.05,
        wireframe: true,
      })
    );
    echo.visible = false;
    scene.add(echo);
    echoMeshes.push({ mesh: echo, target: new THREE.Vector3() });
  }
  let echoTimer = 0;

  // 8. Return Portal back to 3D Google X Atrium (South edge of 4D Plaza, Z = 20)
  const returnPortal = new THREE.Group();
  returnPortal.position.set(0, 0, 20);
  const retArch = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.16, 14, 48), mats.champagneGold);
  retArch.position.y = 2.7;
  const retDisc = new THREE.Mesh(new THREE.CircleGeometry(2.3, 36), vortexMat);
  retDisc.position.y = 2.7;
  const retSignTex = createSignTexture({
    width: 640,
    height: 160,
    bg: '#161c28',
    borderColor: '#d4c098',
    title: '🏛️ 返回 3D Google X 總部',
    subtitle: 'RETURN TO 3D REALITY (按 E 穿越)',
    titleColor: '#f5efe6',
    subtitleColor: '#6ef0c8',
    fontSize: 38,
    subFontSize: 22,
  });
  const retSign = new THREE.Mesh(
    new THREE.BoxGeometry(4.8, 1.0, 0.16),
    new THREE.MeshStandardMaterial({ map: retSignTex })
  );
  retSign.position.set(0, 5.9, 0);
  returnPortal.add(retArch, retDisc, retSign);
  realm.add(returnPortal);

  // Dedicated 4D Ambient/Point Lights
  const light4D1 = new THREE.PointLight(0x52f2ff, 48, 70);
  light4D1.position.set(0, 14, 0);
  const light4D2 = new THREE.PointLight(0xb88cff, 38, 65);
  light4D2.position.set(16, 10, -12);
  realm.add(light4D1, light4D2);

  scene.add(realm);

  interactables.push({
    id: 'portal-to-3d',
    position: new THREE.Vector3(0, WORLD_4D_Y + 1.5, 20),
    radius: 3.8,
    prompt: '穿越維度之門：返回 3D Google X 登月總部',
    onInteract: (ctx) => ctx.exit4DWorld(),
  });

  // =========================================================================
  // C. ANIMATION LOOP FOR PORTAL + 4D REALM + W-AXIS HYPERSPHERES + ECHOES
  // =========================================================================
  animators.push((t, dt, playerPos) => {
    vortexMat.uniforms.uTime.value = t;
    sky4DMat.uniforms.uTime.value = t;

    if (state4D.autoDrift) {
      state4D.wCoord = Math.sin(t * 0.45) * 2.2;
    }
    const W = state4D.wCoord;
    sky4DMat.uniforms.uW.value = W;

    // Update 3D atrium mini-tesseract
    gateTesseract.update(t, 0, 0.9);

    const in4D = playerPos.y < -50;
    if (in4D) {
      cathedralTesseract.update(t, W, 0.75);
      innerTesseract.update(-t * 0.8, -W, 1.1);
      orthoplex.update(t, W);
      dustField.rotation.y = t * 0.04;

      // Real 4D Hypersphere W-axis slicing!
      for (const hs of hyperSpheres) {
        const dw = W - hs.w0;
        const rSq = hs.R4 * hs.R4 - dw * dw;
        if (rSq > 0.01) {
          hs.mesh.visible = true;
          const r3 = Math.sqrt(rSq);
          hs.mesh.scale.setScalar(r3);
          hs.mesh.position.y = hs.baseY + Math.sin(t * 1.4 + hs.phase) * 0.35;
        } else {
          hs.mesh.visible = false;
        }
      }

      // 4D Temporal Echoes trailing behind the 3D character
      echoTimer += dt;
      if (echoTimer > 0.12) {
        echoTimer = 0;
        for (let i = echoMeshes.length - 1; i > 0; i--) {
          echoMeshes[i].target.copy(echoMeshes[i - 1].target);
        }
        echoMeshes[0].target.set(playerPos.x, playerPos.y + 0.9, playerPos.z);
      }
      echoMeshes.forEach((e) => {
        e.mesh.visible = true;
        e.mesh.position.lerp(e.target, Math.min(1, dt * 8));
      });
    } else {
      echoMeshes.forEach((e) => {
        e.mesh.visible = false;
      });
    }
  });

  return { animators, interactables, state4D };
}
