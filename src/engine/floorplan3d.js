import * as THREE from 'three';
import { createFloorplanFloorMaterials, createBotanicalLeafTexture } from './materials.js';

// Dedicated sunlit expansion zone right beside East Wing (never overlaps 1F/2F/4D!)
export const CUSTOM_ZONE_ORIGIN = { x: 95, z: 0 };
const GRID_METERS = 20; // -10m..+10m local coordinates
const WALL_HEIGHT = 4.2;
const WALL_THICK = 0.28;

// Built-in 1-Click Templates
const PRESETS = {
  living: {
    name: '雙予宙生活客廳',
    floorMaterial: 'oak',
    walls: [
      { id: 'w1', x1: -7, z1: -6, x2: 7, z2: -6 },
      { id: 'w2', x1: 7, z1: -6, x2: 7, z2: 6 },
      { id: 'w3', x1: 7, z1: 6, x2: -7, z2: 6 },
      { id: 'w4', x1: -7, z1: 6, x2: -7, z2: -6 },
    ],
    openings: [
      { wallId: 'w3', t: 0.5, type: 'door', width: 2.2 },
      { wallId: 'w1', t: 0.35, type: 'window', width: 3.2 },
      { wallId: 'w1', t: 0.7, type: 'window', width: 3.2 },
      { wallId: 'w2', t: 0.5, type: 'window', width: 4.0 },
    ],
    objects: [
      { type: 'sofa', x: -3.2, z: -2.5 },
      { type: 'table', x: -3.2, z: 0.5 },
      { type: 'holo', x: 3.5, z: -1.5 },
      { type: 'plant', x: -5.5, z: -4.5 },
      { type: 'plant', x: 5.5, z: -4.5 },
      { type: 'plant', x: 5.5, z: 4.2 },
    ],
  },
  corridor: {
    name: '室外玻璃走廊',
    floorMaterial: 'marble',
    walls: [
      { id: 'c1', x1: -9, z1: -3.5, x2: 9, z2: -3.5 },
      { id: 'c2', x1: 9, z1: -3.5, x2: 9, z2: 3.5 },
      { id: 'c3', x1: 9, z1: 3.5, x2: -9, z2: 3.5 },
      { id: 'c4', x1: -9, z1: 3.5, x2: -9, z2: -3.5 },
    ],
    openings: [
      { wallId: 'c4', t: 0.5, type: 'door', width: 2.6 },
      { wallId: 'c2', t: 0.5, type: 'door', width: 2.6 },
      { wallId: 'c1', t: 0.25, type: 'window', width: 4.8 },
      { wallId: 'c1', t: 0.75, type: 'window', width: 4.8 },
      { wallId: 'c3', t: 0.25, type: 'window', width: 4.8 },
      { wallId: 'c3', t: 0.75, type: 'window', width: 4.8 },
    ],
    objects: [
      { type: 'holo', x: -4.0, z: 0 },
      { type: 'holo', x: 4.0, z: 0 },
      { type: 'plant', x: -7.0, z: -2.0 },
      { type: 'plant', x: 0, z: -2.0 },
      { type: 'plant', x: 7.0, z: -2.0 },
      { type: 'plant', x: -7.0, z: 2.0 },
      { type: 'plant', x: 7.0, z: 2.0 },
    ],
  },
};

export class Floorplan3DEditor {
  constructor(scene, mats, callbacks) {
    this.scene = scene;
    this.mats = mats;
    this.callbacks = callbacks; // { onCollidersChanged, onFloorplanUpdated, onEnterIsometric, onWalkInside, showToast }

    this.floorMats = createFloorplanFloorMaterials();
    this.leafTex = createBotanicalLeafTexture('#367d39', '#6ac458');

    // Cozy cream-white, sage-green & baby-blue architectural palette
    this.wallMat = new THREE.MeshStandardMaterial({ color: 0xf7f2e8, roughness: 0.45, metalness: 0.02 });
    this.baseboardMat = new THREE.MeshStandardMaterial({ color: 0xa6c4ae, roughness: 0.48, metalness: 0.04 });
    this.windowGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xb6e0fc,
      transparent: true,
      opacity: 0.28,
      roughness: 0.05,
      metalness: 0.1,
      depthWrite: false,
    });
    this.frameMat = new THREE.MeshStandardMaterial({ color: 0xd8c39b, roughness: 0.3, metalness: 0.7 });

    // Dedicated Three.js group holding all extruded custom 3D meshes
    this.root3D = new THREE.Group();
    this.root3D.position.set(CUSTOM_ZONE_ORIGIN.x, 0, CUSTOM_ZONE_ORIGIN.z);
    this.scene.add(this.root3D);

    // Permanent sunlit expansion deck base so the terrace always looks grounded
    const terraceBase = new THREE.Mesh(
      new THREE.BoxGeometry(26, 0.3, 26),
      new THREE.MeshStandardMaterial({ color: 0xe6e0d5, roughness: 0.65 })
    );
    terraceBase.position.set(CUSTOM_ZONE_ORIGIN.x, -0.22, CUSTOM_ZONE_ORIGIN.z);
    terraceBase.receiveShadow = true;
    this.scene.add(terraceBase);

    // State
    this.tool = 'wall';
    this.data = this._clonePreset(PRESETS.living);
    this.history = [];
    this.isDrawing = false;
    this.dragStart = null;
    this.dragCurrent = null;
    this.holoSpinners = [];

    // DOM references
    this.panelEl = document.getElementById('fp-editor-panel');
    this.canvas = document.getElementById('fp-canvas');
    this.ctx = this.canvas?.getContext('2d');

    this._bindUI();
    this._bindCanvas();

    // Build default preset immediately so custom zone is ready right away
    this.build3D(false);
    this.render2D();

    // Expose global exportFloorplanJSON() for saving & AI Studio integration!
    window.exportFloorplanJSON = () => this.exportFloorplanJSON();
  }

  _clonePreset(p) {
    return JSON.parse(JSON.stringify(p));
  }

  _pushHistory() {
    this.history.push(JSON.stringify(this.data));
    if (this.history.length > 25) this.history.shift();
  }

  togglePanel() {
    this.panelEl?.classList.toggle('hidden');
    this.render2D();
  }

  _bindUI() {
    document.getElementById('btn-open-fp-editor')?.addEventListener('click', () => this.togglePanel());
    document.getElementById('btn-close-fp-editor')?.addEventListener('click', () => this.panelEl?.classList.add('hidden'));

    document.querySelectorAll('.fp-tool-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.fp-tool-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.tool = btn.dataset.tool;
      });
    });

    const floorSelect = document.getElementById('fp-floor-select');
    floorSelect?.addEventListener('change', () => {
      this._pushHistory();
      this.data.floorMaterial = floorSelect.value;
      this.render2D();
    });

    document.getElementById('btn-fp-preset-living')?.addEventListener('click', () => {
      this._pushHistory();
      this.data = this._clonePreset(PRESETS.living);
      if (floorSelect) floorSelect.value = this.data.floorMaterial;
      this.render2D();
      this.build3D(true);
    });

    document.getElementById('btn-fp-preset-corridor')?.addEventListener('click', () => {
      this._pushHistory();
      this.data = this._clonePreset(PRESETS.corridor);
      if (floorSelect) floorSelect.value = this.data.floorMaterial;
      this.render2D();
      this.build3D(true);
    });

    document.getElementById('btn-fp-undo')?.addEventListener('click', () => {
      if (!this.history.length) return;
      this.data = JSON.parse(this.history.pop());
      if (floorSelect) floorSelect.value = this.data.floorMaterial;
      this.render2D();
    });

    document.getElementById('btn-fp-clear')?.addEventListener('click', () => {
      this._pushHistory();
      this.data = { name: '自訂空間', floorMaterial: this.data.floorMaterial, walls: [], openings: [], objects: [] };
      this.render2D();
    });

    document.getElementById('btn-fp-build')?.addEventListener('click', () => this.build3D(true));
    document.getElementById('btn-fp-iso')?.addEventListener('click', () => {
      this.build3D(false);
      this.callbacks.onEnterIsometric(CUSTOM_ZONE_ORIGIN.x, CUSTOM_ZONE_ORIGIN.z);
    });
    document.getElementById('btn-fp-walk')?.addEventListener('click', () => {
      this.build3D(false);
      this.panelEl?.classList.add('hidden');
      this.callbacks.onWalkInside(CUSTOM_ZONE_ORIGIN.x, CUSTOM_ZONE_ORIGIN.z);
    });
    document.getElementById('btn-fp-export')?.addEventListener('click', () => {
      const jsonStr = this.exportFloorplanJSON();
      try {
        navigator.clipboard?.writeText(jsonStr);
      } catch (_) {}
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'google-x-floorplan.json';
      a.click();
      URL.revokeObjectURL(url);
      this.callbacks.showToast('💾 已下載 floorplan JSON 並複製到剪貼簿！（可呼叫 window.exportFloorplanJSON()）');
    });
  }

  _canvasToWorld(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const u = (clientX - rect.left) / rect.width;
    const v = (clientY - rect.top) / rect.height;
    // Snap to 0.5m grid within -10..+10m
    const rawX = (u - 0.5) * GRID_METERS;
    const rawZ = (v - 0.5) * GRID_METERS;
    return {
      x: Math.round(THREE.MathUtils.clamp(rawX, -9.5, 9.5) * 2) / 2,
      z: Math.round(THREE.MathUtils.clamp(rawZ, -9.5, 9.5) * 2) / 2,
    };
  }

  _worldToCanvas(x, z) {
    return {
      cx: (x / GRID_METERS + 0.5) * this.canvas.width,
      cy: (z / GRID_METERS + 0.5) * this.canvas.height,
    };
  }

  _findNearestWall(pt) {
    let best = null;
    let bestDist = 1.2;
    for (const w of this.data.walls) {
      const dx = w.x2 - w.x1, dz = w.z2 - w.z1;
      const lenSq = dx * dx + dz * dz;
      if (lenSq < 0.01) continue;
      const t = THREE.MathUtils.clamp(((pt.x - w.x1) * dx + (pt.z - w.z1) * dz) / lenSq, 0.12, 0.88);
      const px = w.x1 + dx * t, pz = w.z1 + dz * t;
      const dist = Math.hypot(pt.x - px, pt.z - pz);
      if (dist < bestDist) {
        bestDist = dist;
        best = { wall: w, t };
      }
    }
    return best;
  }

  _bindCanvas() {
    if (!this.canvas) return;
    this.canvas.addEventListener('mousedown', (e) => {
      const pt = this._canvasToWorld(e.clientX, e.clientY);
      if (this.tool === 'wall') {
        this.isDrawing = true;
        this.dragStart = pt;
        this.dragCurrent = pt;
        this.render2D();
      } else if (this.tool === 'door' || this.tool === 'window') {
        const hit = this._findNearestWall(pt);
        if (hit) {
          this._pushHistory();
          this.data.openings.push({
            wallId: hit.wall.id,
            t: Number(hit.t.toFixed(2)),
            type: this.tool,
            width: this.tool === 'door' ? 2.2 : 3.0,
          });
          this.render2D();
        } else {
          this.callbacks.showToast('請點擊在已畫好的牆壁線段上放置門或窗！');
        }
      } else {
        this._pushHistory();
        this.data.objects.push({ type: this.tool, x: pt.x, z: pt.z });
        this.render2D();
      }
    });

    this.canvas.addEventListener('mousemove', (e) => {
      if (!this.isDrawing) return;
      this.dragCurrent = this._canvasToWorld(e.clientX, e.clientY);
      this.render2D();
    });

    window.addEventListener('mouseup', () => {
      if (!this.isDrawing) return;
      this.isDrawing = false;
      if (this.dragStart && this.dragCurrent) {
        const len = Math.hypot(this.dragCurrent.x - this.dragStart.x, this.dragCurrent.z - this.dragStart.z);
        if (len >= 0.9) {
          this._pushHistory();
          this.data.walls.push({
            id: `w_${Date.now()}_${Math.floor(Math.random() * 999)}`,
            x1: this.dragStart.x,
            z1: this.dragStart.z,
            x2: this.dragCurrent.x,
            z2: this.dragCurrent.z,
          });
        }
      }
      this.dragStart = null;
      this.dragCurrent = null;
      this.render2D();
    });
  }

  render2D() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const w = this.canvas.width, h = this.canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle dark architectural blueprint grid
    ctx.fillStyle = '#0c1320';
    ctx.fillRect(0, 0, w, h);

    const step = w / GRID_METERS;
    for (let i = 0; i <= GRID_METERS; i++) {
      const p = i * step;
      ctx.strokeStyle = i % 5 === 0 ? 'rgba(212, 192, 152, 0.25)' : 'rgba(255, 255, 255, 0.07)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(w, p); ctx.stroke();
    }

    // Draw walls
    for (const wall of this.data.walls) {
      const a = this._worldToCanvas(wall.x1, wall.z1);
      const b = this._worldToCanvas(wall.x2, wall.z2);
      ctx.strokeStyle = '#f5efe6';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(a.cx, a.cy); ctx.lineTo(b.cx, b.cy); ctx.stroke();
    }

    // Draw doors & windows on walls
    for (const op of this.data.openings) {
      const wall = this.data.walls.find((x) => x.id === op.wallId);
      if (!wall) continue;
      const wx = wall.x1 + (wall.x2 - wall.x1) * op.t;
      const wz = wall.z1 + (wall.z2 - wall.z1) * op.t;
      const ang = Math.atan2(wall.z2 - wall.z1, wall.x2 - wall.x1);
      const p = this._worldToCanvas(wx, wz);
      const halfPx = (op.width / 2) * step;

      ctx.save();
      ctx.translate(p.cx, p.cy);
      ctx.rotate(ang);
      ctx.strokeStyle = op.type === 'door' ? '#6ef0c8' : '#7ecbff';
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(-halfPx, 0); ctx.lineTo(halfPx, 0); ctx.stroke();
      ctx.restore();
    }

    // Draw placed objects
    const iconMap = { plant: '🌿', table: '🪑', holo: '✨', sofa: '🛋️' };
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const obj of this.data.objects) {
      const p = this._worldToCanvas(obj.x, obj.z);
      ctx.fillStyle = 'rgba(212, 192, 152, 0.25)';
      ctx.beginPath(); ctx.arc(p.cx, p.cy, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillText(iconMap[obj.type] || '●', p.cx, p.cy + 1);
    }

    // Active drag preview
    if (this.isDrawing && this.dragStart && this.dragCurrent) {
      const a = this._worldToCanvas(this.dragStart.x, this.dragStart.z);
      const b = this._worldToCanvas(this.dragCurrent.x, this.dragCurrent.z);
      ctx.strokeStyle = '#6ef0c8';
      ctx.lineWidth = 4;
      ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.moveTo(a.cx, a.cy); ctx.lineTo(b.cx, b.cy); ctx.stroke();
      ctx.setLineDash([]);
      const len = Math.hypot(this.dragCurrent.x - this.dragStart.x, this.dragCurrent.z - this.dragStart.z).toFixed(1);
      ctx.fillStyle = '#6ef0c8';
      ctx.font = '700 12px Consolas, monospace';
      ctx.fillText(`${len}m`, (a.cx + b.cx) / 2, (a.cy + b.cy) / 2 - 10);
    }
  }

  // Real-time 2D -> 3D Extrusion + Automatic Floor + Cozy Lighting + Exact Wall Colliders!
  build3D(notify = true) {
    // Dispose & clear previous custom 3D meshes
    while (this.root3D.children.length > 0) {
      const child = this.root3D.children.pop();
      this.root3D.remove(child);
    }
    this.holoSpinners = [];

    const colliders = [];

    // Compute floor bounding box from walls
    let minX = -6, maxX = 6, minZ = -6, maxZ = 6;
    if (this.data.walls.length > 0) {
      minX = Infinity; maxX = -Infinity; minZ = Infinity; maxZ = -Infinity;
      this.data.walls.forEach((w) => {
        minX = Math.min(minX, w.x1, w.x2);
        maxX = Math.max(maxX, w.x1, w.x2);
        minZ = Math.min(minZ, w.z1, w.z2);
        maxZ = Math.max(maxZ, w.z1, w.z2);
      });
    }
    const floorW = Math.max(6, maxX - minX + 1.2);
    const floorD = Math.max(6, maxZ - minZ + 1.2);
    const floorCX = (minX + maxX) / 2;
    const floorCZ = (minZ + maxZ) / 2;

    const chosenFloorMat = this.floorMats[this.data.floorMaterial] || this.floorMats.oak;
    const floorMesh = new THREE.Mesh(new THREE.BoxGeometry(floorW, 0.16, floorD), chosenFloorMat);
    floorMesh.position.set(floorCX, 0.02, floorCZ);
    floorMesh.receiveShadow = true;
    this.root3D.add(floorMesh);

    // Cozy warm cream + sage + baby-blue interior lighting (bright & inviting!)
    const warmLight = new THREE.PointLight(0xfff4df, 28, 32);
    warmLight.position.set(floorCX, 3.8, floorCZ);
    const babyBlueFill = new THREE.PointLight(0xd2ebff, 12, 26);
    babyBlueFill.position.set(floorCX - 3, 3.2, floorCZ + 2);
    this.root3D.add(warmLight, babyBlueFill);

    // Extrude each 2D wall segment along Y axis, splitting cleanly around Doors & Windows!
    const addWallSegmentMesh = (sx1, sz1, sx2, sz2, yBot, yTop, mat, addCollider = true) => {
      const dx = sx2 - sx1, dz = sz2 - sz1;
      const len = Math.hypot(dx, dz);
      if (len < 0.08) return;
      const h = yTop - yBot;
      const ang = Math.atan2(dz, dx);

      const wallMesh = new THREE.Mesh(new THREE.BoxGeometry(len, h, WALL_THICK), mat);
      wallMesh.position.set((sx1 + sx2) / 2, yBot + h / 2, (sz1 + sz2) / 2);
      wallMesh.rotation.y = -ang;
      wallMesh.castShadow = true;
      wallMesh.receiveShadow = true;
      this.root3D.add(wallMesh);

      // Sage-green architectural baseboard along bottom of full-height walls
      if (yBot < 0.1 && mat === this.wallMat) {
        const base = new THREE.Mesh(new THREE.BoxGeometry(len + 0.02, 0.18, WALL_THICK + 0.04), this.baseboardMat);
        base.position.set((sx1 + sx2) / 2, 0.14, (sz1 + sz2) / 2);
        base.rotation.y = -ang;
        this.root3D.add(base);
      }

      if (addCollider) {
        colliders.push({
          x1: CUSTOM_ZONE_ORIGIN.x + sx1,
          z1: CUSTOM_ZONE_ORIGIN.z + sz1,
          x2: CUSTOM_ZONE_ORIGIN.x + sx2,
          z2: CUSTOM_ZONE_ORIGIN.z + sz2,
        });
      }
    };

    for (const wall of this.data.walls) {
      const dx = wall.x2 - wall.x1, dz = wall.z2 - wall.z1;
      const totalLen = Math.hypot(dx, dz);
      if (totalLen < 0.2) continue;

      const ops = this.data.openings
        .filter((o) => o.wallId === wall.id)
        .map((o) => ({
          ...o,
          u0: Math.max(0.03, o.t - o.width / (2 * totalLen)),
          u1: Math.min(0.97, o.t + o.width / (2 * totalLen)),
        }))
        .sort((a, b) => a.u0 - b.u0);

      let cursor = 0;
      const ptAt = (u) => [wall.x1 + dx * u, wall.z1 + dz * u];

      for (const op of ops) {
        if (op.u0 > cursor + 0.01) {
          const [ax, az] = ptAt(cursor);
          const [bx, bz] = ptAt(op.u0);
          addWallSegmentMesh(ax, az, bx, bz, 0.08, WALL_HEIGHT, this.wallMat, true);
        }
        const [ox1, oz1] = ptAt(op.u0);
        const [ox2, oz2] = ptAt(op.u1);

        if (op.type === 'door') {
          // Door header above 2.6m + walkable open doorway (NO collider!)
          addWallSegmentMesh(ox1, oz1, ox2, oz2, 2.6, WALL_HEIGHT, this.wallMat, false);
          addWallSegmentMesh(ox1, oz1, ox2, oz2, 2.52, 2.62, this.frameMat, false);
        } else {
          // Window sill (0..0.95m), header (3.1..4.2m), and baby-blue glass pane (solid collider!)
          addWallSegmentMesh(ox1, oz1, ox2, oz2, 0.08, 0.95, this.wallMat, true);
          addWallSegmentMesh(ox1, oz1, ox2, oz2, 3.1, WALL_HEIGHT, this.wallMat, false);
          addWallSegmentMesh(ox1, oz1, ox2, oz2, 0.95, 3.1, this.windowGlassMat, false);
        }
        cursor = Math.max(cursor, op.u1);
      }

      if (cursor < 0.99) {
        const [ax, az] = ptAt(cursor);
        const [bx, bz] = ptAt(1);
        addWallSegmentMesh(ax, az, bx, bz, 0.08, WALL_HEIGHT, this.wallMat, true);
      }
    }

    // Spawn 3D Objects placed in the 2D Editor
    for (const obj of this.data.objects) {
      if (obj.type === 'plant') {
        const g = new THREE.Group();
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.28, 0.55, 18), this.mats.concrete);
        pot.position.y = 0.35;
        const leafMat = new THREE.MeshStandardMaterial({ map: this.leafTex, side: THREE.DoubleSide, roughness: 0.4 });
        g.add(pot);
        for (let i = 0; i < 8; i++) {
          const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.8), leafMat);
          const ang = (i / 8) * Math.PI * 2;
          leaf.position.set(Math.cos(ang) * 0.14, 0.85, Math.sin(ang) * 0.14);
          leaf.rotation.set(0.45, ang, 0);
          g.add(leaf);
        }
        g.position.set(obj.x, 0, obj.z);
        this.root3D.add(g);
      } else if (obj.type === 'table') {
        const g = new THREE.Group();
        const top = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.08, 24), this.mats.lightOak);
        top.position.y = 0.8;
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.25, 0.72, 12), this.mats.darkSteel);
        leg.position.y = 0.44;
        g.add(top, leg);
        [-1.15, 1.15].forEach((cx) => {
          const seat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.55), this.baseboardMat);
          seat.position.set(cx, 0.52, 0);
          const back = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.52), this.baseboardMat);
          back.position.set(cx + (cx > 0 ? 0.24 : -0.24), 0.76, 0);
          g.add(seat, back);
        });
        g.position.set(obj.x, 0, obj.z);
        this.root3D.add(g);
      } else if (obj.type === 'holo') {
        const g = new THREE.Group();
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.82, 0.95, 24), this.mats.architecturalWhite);
        ped.position.y = 0.55;
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.04, 10, 32), this.mats.ledCyan);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 1.06;
        const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.48, 0), this.mats.ledCyan);
        crystal.position.y = 1.85;
        g.add(ped, ring, crystal);
        g.position.set(obj.x, 0, obj.z);
        this.root3D.add(g);
        this.holoSpinners.push(crystal);
      } else if (obj.type === 'sofa') {
        const g = new THREE.Group();
        const seat = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.48, 1.1), this.mats.cobaltSofa);
        seat.position.y = 0.32;
        const back = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.75, 0.28), this.mats.cobaltSofa);
        back.position.set(0, 0.68, -0.45);
        g.add(seat, back);
        g.position.set(obj.x, 0, obj.z);
        this.root3D.add(g);
      }
    }

    this.callbacks.onCollidersChanged(colliders);
    this.callbacks.onFloorplanUpdated(this.data, CUSTOM_ZONE_ORIGIN);
    if (notify) {
      this.callbacks.showToast(`✨ 已生成 3D 空間「${this.data.name}」（${this.data.walls.length} 面牆 · ${colliders.length} 條碰撞體）`);
    }
  }

  update(t) {
    for (const c of this.holoSpinners) {
      c.rotation.y = t * 1.1;
      c.position.y = 1.85 + Math.sin(t * 2) * 0.12;
    }
  }

  exportFloorplanJSON() {
    return JSON.stringify(
      {
        version: '1.0',
        origin: CUSTOM_ZONE_ORIGIN,
        ...this.data,
      },
      null,
      2
    );
  }
}
