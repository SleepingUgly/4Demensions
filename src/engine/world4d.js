import * as THREE from 'three';
import { createArchSignTexture } from './materials.js';

export const WORLD_4D_Y = -320;

function createTesseract({ scale = 18, edgeColor = 0x52f2ff, nodeColor = 0xffd27a, nodeRadius = 0.36 }) {
  const group = new THREE.Group();
  const verts4 = [];
  for (let i = 0; i < 16; i++) {
    verts4.push(new THREE.Vector4(i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1, i & 8 ? 1 : -1));
  }
  const edges = [];
  for (let i = 0; i < 16; i++) {
    for (let a = 0; a < 4; a++) {
      const j = i ^ (1 << a);
      if (i < j) edges.push([i, j]);
    }
  }
  const linePos = new Float32Array(edges.length * 2 * 3);
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.BufferAttribute(linePos, 3));
  const lines = new THREE.LineSegments(
    lineGeo,
    new THREE.LineBasicMaterial({ color: edgeColor, transparent: true, opacity: 0.92 })
  );
  group.add(lines);

  const nGeo = new THREE.SphereGeometry(nodeRadius, 14, 12);
  const nMat = new THREE.MeshStandardMaterial({ color: nodeColor, emissive: nodeColor, emissiveIntensity: 2.0 });
  const nodes = verts4.map(() => {
    const m = new THREE.Mesh(nGeo, nMat);
    group.add(m);
    return m;
  });

  const proj = verts4.map(() => new THREE.Vector3());

  function update(t, wOffset = 0, speed = 1.0) {
    const aXW = t * 0.42 * speed + wOffset * 0.65;
    const aYW = t * 0.29 * speed;
    const aZW = t * 0.35 * speed - wOffset * 0.4;
    const cXW = Math.cos(aXW), sXW = Math.sin(aXW);
    const cYW = Math.cos(aYW), sYW = Math.sin(aYW);
    const cZW = Math.cos(aZW), sZW = Math.sin(aZW);

    for (let i = 0; i < 16; i++) {
      const v = verts4[i];
      let x = v.x, y = v.y, z = v.z, w = v.w;
      let nx = x * cXW - w * sXW, nw = x * sXW + w * cXW; x = nx; w = nw;
      let ny = y * cYW - w * sYW; nw = y * sYW + w * cYW; y = ny; w = nw;
      let nz = z * cZW - w * sZW; nw = z * sZW + w * cZW; z = nz; w = nw;

      const wDist = 3.1 - w * 0.72;
      const pScale = scale / Math.max(0.9, wDist);
      proj[i].set(x * pScale, y * pScale, z * pScale);
      nodes[i].position.copy(proj[i]);
      nodes[i].scale.setScalar(THREE.MathUtils.clamp(1.4 / wDist, 0.45, 1.5));
    }

    let k = 0;
    for (const [a, b] of edges) {
      linePos[k++] = proj[a].x; linePos[k++] = proj[a].y; linePos[k++] = proj[a].z;
      linePos[k++] = proj[b].x; linePos[k++] = proj[b].y; linePos[k++] = proj[b].z;
    }
    lineGeo.attributes.position.needsUpdate = true;
  }

  return { group, update };
}

function create16Cell(scale = 5.4) {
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
      if (Math.floor(i / 2) !== Math.floor(j / 2)) edges.push([i, j]);
    }
  }
  const posArr = new Float32Array(edges.length * 2 * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
  group.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xffcf70 })));
  const proj = verts.map(() => new THREE.Vector3());

  function update(t, wOffset = 0) {
    const a = t * 0.55 + wOffset * 0.8;
    const b = t * 0.37;
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
    for (let i = 0; i < 8; i++) {
      const v = verts[i];
      let x = v.x * ca - v.w * sa, w = v.x * sa + v.w * ca;
      let y = v.y * cb - v.z * sb, z = v.y * sb + v.z * cb;
      const s = scale / Math.max(0.8, 2.6 - w * 0.7);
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
  const state4D = { wCoord: 0.0, autoDrift: false };

  // A. 3D -> 4D Dimensional Gateway in 1F Google X Atrium (X: -12.5, Z: 22)
  const gate3D = new THREE.Group();
  gate3D.position.set(-12.5, 0, 22);
  gate3D.rotation.y = Math.PI / 2;

  const arch = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.18, 16, 48), mats.champagneGold);
  arch.position.y = 2.8;
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(2.36, 0.06, 12, 48), mats.ledViolet);
  innerRing.position.y = 2.8;

  const vortexMat = new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0) discard;
        float ang = atan(p.y, p.x);
        float sp = sin(ang * 5.0 - uTime * 3.5 + r * 12.0) * 0.5 + 0.5;
        vec3 col = mix(vec3(0.24, 0.85, 1.0), vec3(0.68, 0.34, 1.0), sp);
        col = mix(col, vec3(0.95, 0.82, 0.55), smoothstep(0.65, 1.0, r));
        float a = (0.48 + 0.44 * sp) * (1.0 - smoothstep(0.88, 1.0, r));
        gl_FragColor = vec4(col, a);
      }
    `,
  });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(2.34, 40), vortexMat);
  disc.position.y = 2.8;

  const miniTess = createTesseract({ scale: 1.5, edgeColor: 0x7df9ff, nodeColor: 0xffd075, nodeRadius: 0.07 });
  miniTess.group.position.set(0, 2.8, 0.2);

  const gSign = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 1.05, 0.16),
    new THREE.MeshStandardMaterial({
      map: createArchSignTexture({ title: '🌀 4D 超維度世界躍遷門', subtitle: '3D → 4D DIMENSIONAL PORTAL (按 E 步入 4D)', accent: '#7df9ff', bg: '#110d24' }),
    })
  );
  gSign.position.set(0, 6.2, 0);
  gate3D.add(arch, innerRing, disc, miniTess.group, gSign);
  scene.add(gate3D);

  interactables.push({
    id: 'portal-to-4d',
    position: new THREE.Vector3(-12.5, 1.5, 22),
    radius: 3.8,
    prompt: '穿越維度之門：從 3D Google 總部步入「4D 超維度世界」',
    onInteract: (ctx) => ctx.enter4DWorld(),
  });

  // B. 4D Hyper-World Realm at Y = -120
  const realm = new THREE.Group();
  realm.position.set(0, WORLD_4D_Y, 0);

  const sky4DMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { uTime: { value: 0 }, uW: { value: 0 } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      uniform float uTime; uniform float uW; varying vec3 vDir;
      void main() {
        float wv = sin(vDir.x * 6.0 + uTime * 0.4 + uW * 1.5) * cos(vDir.z * 6.0 - uTime * 0.3);
        vec3 deep = vec3(0.02, 0.03, 0.09);
        vec3 a1 = vec3(0.12, 0.42, 0.72);
        vec3 a2 = vec3(0.46, 0.14, 0.68);
        vec3 col = mix(deep, mix(a1, a2, 0.5 + 0.5 * sin(uW + wv)), smoothstep(-0.2, 0.7, abs(wv)) * 0.55);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  realm.add(new THREE.Mesh(new THREE.SphereGeometry(135, 32, 24), sky4DMat));

  const plaza = new THREE.Mesh(
    new THREE.CylinderGeometry(28, 30, 0.4, 48),
    new THREE.MeshPhysicalMaterial({ color: 0x0c1324, roughness: 0.1, metalness: 0.7, clearcoat: 1.0, transparent: true, opacity: 0.9 })
  );
  plaza.position.y = -0.2;
  realm.add(plaza);
  const grid = new THREE.PolarGridHelper(28, 16, 8, 64, 0x52f2ff, 0x9b6bff);
  grid.position.y = 0.03;
  realm.add(grid);

  // Delicate shimmering crystalline 4D facets on the Cathedral Tesseract
  const facetMat = new THREE.MeshPhysicalMaterial({
    color: 0x52d8ff,
    emissive: 0x1a4888,
    emissiveIntensity: 0.45,
    transparent: true,
    opacity: 0.14,
    roughness: 0.05,
    metalness: 0.2,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const crystalCore = new THREE.Mesh(new THREE.IcosahedronGeometry(3.4, 0), facetMat);
  crystalCore.position.set(0, 9.5, 0);
  realm.add(crystalCore);

  const cathedral = createTesseract({ scale: 18, edgeColor: 0x52f2ff, nodeColor: 0xffd27a, nodeRadius: 0.4 });
  cathedral.group.position.set(0, 12, 0);
  const inner = createTesseract({ scale: 7.5, edgeColor: 0xffc86b, nodeColor: 0x6ef0c8, nodeRadius: 0.22 });
  inner.group.position.set(0, 9.5, 0);
  const cell16 = create16Cell(5.4);
  cell16.group.position.set(0, 6.5, -18);
  realm.add(cathedral.group, inner.group, cell16.group);

  // 12 Real 4D Hypersphere Cross-Sections: r3(W) = sqrt(R4^2 - (W - w0)^2)
  const hyperSpheres = [];
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const dist = 13 + (i % 3) * 4.5;
    const w0 = -2.2 + (i / 11) * 4.4;
    const R4 = 1.35 + (i % 3) * 0.35;
    const hue = ((i / 12) * 0.75 + 0.45) % 1;
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(1, 28, 22),
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color().setHSL(hue, 0.85, 0.6),
        emissive: new THREE.Color().setHSL(hue, 0.9, 0.35),
        emissiveIntensity: 1.1,
        roughness: 0.06,
        metalness: 0.25,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.88,
      })
    );
    const baseY = 2.6 + (i % 4) * 1.4;
    mesh.position.set(Math.cos(ang) * dist, baseY, Math.sin(ang) * dist);
    realm.add(mesh);
    hyperSpheres.push({ mesh, w0, R4, baseY, phase: i * 0.7 });
  }

  // 4D Temporal Echoes trailing behind the 3D character
  const echoes = [];
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.24, 1.0, 6, 12),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x6ef0c8 : 0xb88cff, transparent: true, opacity: 0.35 - i * 0.045, wireframe: true })
    );
    m.visible = false;
    scene.add(m);
    echoes.push({ mesh: m, target: new THREE.Vector3() });
  }
  let echoTimer = 0;

  // Return Portal to 3D Google X HQ
  const retPortal = new THREE.Group();
  retPortal.position.set(0, 0, 20);
  const rArch = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.16, 14, 48), mats.champagneGold);
  rArch.position.y = 2.7;
  const rDisc = new THREE.Mesh(new THREE.CircleGeometry(2.3, 36), vortexMat);
  rDisc.position.y = 2.7;
  const rSign = new THREE.Mesh(
    new THREE.BoxGeometry(4.8, 1.0, 0.16),
    new THREE.MeshStandardMaterial({
      map: createArchSignTexture({ title: '🏛️ 返回 3D Google X 總部', subtitle: 'RETURN TO 3D REALITY (按 E 穿越)', accent: '#6ef0c8' }),
    })
  );
  rSign.position.set(0, 5.9, 0);
  retPortal.add(rArch, rDisc, rSign);
  realm.add(retPortal);

  const l1 = new THREE.PointLight(0x52f2ff, 50, 75); l1.position.set(0, 14, 0);
  const l2 = new THREE.PointLight(0xb88cff, 40, 65); l2.position.set(16, 10, -12);
  realm.add(l1, l2);
  scene.add(realm);

  interactables.push({
    id: 'portal-to-3d',
    position: new THREE.Vector3(0, WORLD_4D_Y + 1.5, 20),
    radius: 3.8,
    prompt: '穿越維度之門：返回 3D Google X 總部',
    onInteract: (ctx) => ctx.exit4DWorld(),
  });

  animators.push((t, dt, p) => {
    vortexMat.uniforms.uTime.value = t;
    sky4DMat.uniforms.uTime.value = t;
    if (state4D.autoDrift) state4D.wCoord = Math.sin(t * 0.45) * 2.2;
    const W = state4D.wCoord;
    sky4DMat.uniforms.uW.value = W;
    miniTess.update(t, 0, 0.9);

    const in4D = p.y < -50;
    realm.visible = in4D;
    if (in4D) {
      crystalCore.rotation.x = t * 0.35 + W * 0.6;
      crystalCore.rotation.y = t * 0.48 - W * 0.5;
      crystalCore.scale.setScalar(1.0 + Math.sin(W * 1.4) * 0.25);
      cathedral.update(t, W, 0.75);
      inner.update(-t * 0.8, -W, 1.1);
      cell16.update(t, W);
      for (const hs of hyperSpheres) {
        const dw = W - hs.w0;
        const rSq = hs.R4 * hs.R4 - dw * dw;
        if (rSq > 0.01) {
          hs.mesh.visible = true;
          hs.mesh.scale.setScalar(Math.sqrt(rSq));
          hs.mesh.position.y = hs.baseY + Math.sin(t * 1.4 + hs.phase) * 0.35;
        } else {
          hs.mesh.visible = false;
        }
      }
      echoTimer += dt;
      if (echoTimer > 0.12) {
        echoTimer = 0;
        for (let i = echoes.length - 1; i > 0; i--) echoes[i].target.copy(echoes[i - 1].target);
        echoes[0].target.set(p.x, p.y + 0.9, p.z);
      }
      echoes.forEach((e) => { e.mesh.visible = true; e.mesh.position.lerp(e.target, Math.min(1, dt * 8)); });
    } else {
      echoes.forEach((e) => { e.mesh.visible = false; });
    }
  });

  return { animators, interactables, state4D };
}
