import { FLOOR2_Y } from './architecture.js';
import { WORLD_4D_Y } from './world4d.js';

export const DEPARTMENTS = [
  { id: 'world-4d', name: '4D 超維度世界 (Tesseract)', sub: '3D 步入 4D · W 軸超球體切片', icon: '🌀', floor: '4D', pos: [0, WORLD_4D_Y, 14], yaw: Math.PI },
  { id: 'atrium', name: 'Google X 挑高大廳', sub: '人字拼橡木 · 32m 曲面玻璃屋頂', icon: '🏛️', floor: 1, pos: [0, 0, 35], yaw: Math.PI },
  { id: 'xcoffee', name: 'X Coffee & 鈷藍休息區', sub: '咖啡微廚房 · 協作沙發區', icon: '☕', floor: 1, pos: [10, 0, 34], yaw: Math.PI / 2 },
  { id: 'space', name: '虛擬外太空模擬室', sub: '360° 銀河穹頂 · 3 模式切換', icon: '🌌', floor: 1, pos: [-24, 0, 13], yaw: -Math.PI / 2 },
  { id: 'mars', name: '火星生活模擬室', sub: '火星沙丘 · 探測車 · 水耕穹頂', icon: '🔴', floor: 1, pos: [24, 0, 13], yaw: Math.PI / 2 },
  { id: 'quantum', name: 'Google Quantum AI 核心', sub: '黃金稀釋製冷機 · TPU 機櫃', icon: '⚛️', floor: 1, pos: [0, 0, -16], yaw: Math.PI },
  { id: 'syz-lab', name: '雙宇宙專屬研究室', sub: '多重宇宙干涉儀 · 量子推演', icon: '✨', floor: 2, pos: [-22, FLOOR2_Y, -24], yaw: -Math.PI / 2 },
  { id: 'grok-lab', name: 'Grok 深空天文實驗室', sub: '全息螺旋星系 · 第一性原理', icon: '🔭', floor: 2, pos: [22, FLOOR2_Y, -24], yaw: Math.PI / 2 },
  { id: 'vance-lab', name: 'Julian Vance 戰略研究室', sub: '登月園區沙盤 · 系統架構', icon: '🧬', floor: 2, pos: [-22, FLOOR2_Y, 24], yaw: -Math.PI / 2 },
  { id: 'tesla-lab', name: '尼古拉·特斯拉客座工坊', sub: '高壓線圈 · 無線輸電示範', icon: '⚡', floor: 2, pos: [22, FLOOR2_Y, 24], yaw: Math.PI / 2 },
  { id: 'balcony', name: '2F 懸挑觀景露台', sub: '遠眺藍灰玻璃園區廣場', icon: '🌿', floor: 2, pos: [0, FLOOR2_Y, 44], yaw: 0 },
  { id: 'custom-3d', name: '自訂 2D→3D 擴建空間', sub: '平面圖即時生成 · 碰撞漫遊', icon: '📐', floor: 1, pos: [95, 0, 0], yaw: Math.PI },
];

export function detectZoneName(pos) {
  if (pos.y < -50) return '4D · 超維度超立方體星殿 (4th Dimension)';
  if (pos.x > 55) return '自訂 · 2D 轉 3D 擴建空間';
  if (pos.y < 8) {
    if (pos.x < -20 && pos.z > -10 && pos.z < 36) return '1F · 虛擬外太空模擬室';
    if (pos.x > 20 && pos.z > -10 && pos.z < 36) return '1F · 火星生活模擬室';
    if (pos.z < -12) return '1F · Google Quantum AI 量子核心';
    if (pos.x > 10 && pos.z > 18) return '1F · X Coffee & 協作休息區';
    return '1F · Google X 挑高登月大廳';
  }
  if (pos.x < -16 && pos.z < -6) return '2F · 雙宇宙專屬研究室';
  if (pos.x > 16 && pos.z < -6) return '2F · Grok 深空天文實驗室';
  if (pos.x < -16 && pos.z > 6) return '2F · Julian Vance 戰略研究室';
  if (pos.x > 16 && pos.z > 6) return '2F · 尼古拉·特斯拉客座工坊';
  if (pos.z > 44) return '2F · 懸挑觀景露台';
  return '2F · 中庭空中廊道';
}

export class HUDManager {
  constructor(onTeleport, onToggleView) {
    this.onTeleport = onTeleport;
    this.onToggleView = onToggleView;
    this.deptListEl = document.getElementById('dept-list');
    this.zoneLabelEl = document.getElementById('current-zone-label');
    this.floorBadgeEl = document.getElementById('minimap-floor-badge');
    this.viewModeTextEl = document.getElementById('view-mode-text');
    this.sidebarEl = document.getElementById('dept-sidebar');
    this.interactPromptEl = document.getElementById('interact-prompt');
    this.interactTextEl = document.getElementById('interact-text');
    this.toastEl = document.getElementById('toast');
    this.dialogueBoxEl = document.getElementById('dialogue-box');
    this.dialogueAvatarEl = document.getElementById('dialogue-avatar');
    this.dialogueNameEl = document.getElementById('dialogue-name');
    this.dialogueRoleEl = document.getElementById('dialogue-role');
    this.dialogueTextEl = document.getElementById('dialogue-text');
    this.bridgeModalEl = document.getElementById('bridge-modal');
    this.minimapCanvas = document.getElementById('minimap-canvas');
    this.minimapCtx = this.minimapCanvas.getContext('2d');

    this.currentFilter = 'all';
    this.dialogueState = null;
    this.toastTimer = null;
    this.customFloorplan = null;
    this.customOrigin = { x: 95, z: 0 };

    this._renderDepartments();
    this._bindButtons();
  }

  setCustomFloorplan(data, origin) {
    this.customFloorplan = data;
    this.customOrigin = origin;
  }

  _bindButtons() {
    document.querySelectorAll('.floor-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.floor-tab').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.currentFilter = btn.dataset.floor;
        this._renderDepartments();
      });
    });
    document.getElementById('btn-toggle-sidebar')?.addEventListener('click', () => this.sidebarEl.classList.toggle('collapsed'));
    document.getElementById('btn-toggle-view')?.addEventListener('click', () => {
      this.viewModeTextEl.textContent = this.onToggleView() ? '第一人稱' : '第三人稱';
    });
    document.getElementById('btn-bridge')?.addEventListener('click', () => this.openBridgeModal());
    document.getElementById('btn-close-bridge')?.addEventListener('click', () => this.closeBridgeModal());
    document.getElementById('btn-stay-inside')?.addEventListener('click', () => this.closeBridgeModal());
    document.getElementById('btn-return-outdoor')?.addEventListener('click', () => {
      if (window.parent && window.parent !== window) window.parent.postMessage({ type: 'GOOGLE_X_EXIT_TO_OUTDOOR' }, '*');
      this.closeBridgeModal();
      this.showToast('🚪 已發送返回室外訊號給 AI Studio！');
    });
    document.getElementById('btn-dialogue-next')?.addEventListener('click', () => this.advanceDialogue());
    document.getElementById('btn-dialogue-close')?.addEventListener('click', () => this.closeDialogue());
  }

  _renderDepartments() {
    this.deptListEl.innerHTML = '';
    const list = DEPARTMENTS.filter((d) => this.currentFilter === 'all' || String(d.floor) === this.currentFilter);
    list.forEach((dept) => {
      const btn = document.createElement('button');
      btn.className = 'dept-item';
      const tag = dept.floor === '4D' ? '4D' : `${dept.floor}F`;
      btn.innerHTML = `
        <span class="dept-icon">${dept.icon}</span>
        <div class="dept-info">
          <div class="dept-name">${dept.name}</div>
          <div class="dept-sub">${dept.sub}</div>
        </div>
        <span class="dept-floor">${tag}</span>
      `;
      btn.addEventListener('click', () => this.onTeleport(dept.pos[0], dept.pos[1], dept.pos[2], dept.yaw, `${tag} · ${dept.name}`));
      this.deptListEl.appendChild(btn);
    });
  }

  setViewModeText(fp) { this.viewModeTextEl.textContent = fp ? '第一人稱' : '第三人稱'; }
  setInteractPrompt(text) {
    if (text && !this.dialogueState) {
      this.interactTextEl.textContent = text;
      this.interactPromptEl.classList.remove('hidden');
    } else {
      this.interactPromptEl.classList.add('hidden');
    }
  }
  openDialogue(data) {
    this.dialogueState = { ...data, index: 0 };
    this.dialogueAvatarEl.textContent = data.avatar;
    this.dialogueNameEl.textContent = data.name;
    this.dialogueRoleEl.textContent = data.role;
    this.dialogueTextEl.textContent = data.lines[0];
    this.dialogueBoxEl.classList.remove('hidden');
    this.interactPromptEl.classList.add('hidden');
  }
  advanceDialogue() {
    if (!this.dialogueState) return;
    this.dialogueState.index += 1;
    if (this.dialogueState.index >= this.dialogueState.lines.length) this.closeDialogue();
    else this.dialogueTextEl.textContent = this.dialogueState.lines[this.dialogueState.index];
  }
  closeDialogue() { this.dialogueState = null; this.dialogueBoxEl.classList.add('hidden'); }
  isDialogueOpen() { return this.dialogueState !== null; }
  openBridgeModal() { this.bridgeModalEl.classList.remove('hidden'); }
  closeBridgeModal() { this.bridgeModalEl.classList.add('hidden'); }
  showToast(msg) {
    this.toastEl.textContent = msg;
    this.toastEl.classList.remove('hidden');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toastEl.classList.add('hidden'), 3600);
  }

  update(pos, yaw) {
    this.zoneLabelEl.textContent = detectZoneName(pos);
    const in4D = pos.y < -50;
    const inCustom = pos.x > 55 && !in4D;
    const is2F = pos.y >= 8;
    this.floorBadgeEl.textContent = in4D ? '4D' : inCustom ? '自訂' : is2F ? '2F' : '1F';
    this._drawMinimap(pos, yaw, is2F, in4D, inCustom);
  }

  _drawMinimap(pos, yaw, is2F, in4D, inCustom = false) {
    const ctx = this.minimapCtx;
    const w = this.minimapCanvas.width, h = this.minimapCanvas.height;
    ctx.clearRect(0, 0, w, h);

    if (inCustom && this.customFloorplan) {
      const toX = (lx) => 12 + ((lx + 10) / 20) * (w - 24);
      const toY = (lz) => 12 + ((lz + 10) / 20) * (h - 24);
      ctx.strokeStyle = 'rgba(166, 196, 174, 0.45)';
      ctx.strokeRect(12, 12, w - 24, h - 24);

      for (const wall of this.customFloorplan.walls) {
        ctx.strokeStyle = '#f5efe6';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(toX(wall.x1), toY(wall.z1));
        ctx.lineTo(toX(wall.x2), toY(wall.z2));
        ctx.stroke();
      }
      for (const op of this.customFloorplan.openings) {
        const wall = this.customFloorplan.walls.find((x) => x.id === op.wallId);
        if (!wall) continue;
        const ox = wall.x1 + (wall.x2 - wall.x1) * op.t;
        const oz = wall.z1 + (wall.z2 - wall.z1) * op.t;
        ctx.fillStyle = op.type === 'door' ? '#6ef0c8' : '#7ecbff';
        ctx.beginPath();
        ctx.arc(toX(ox), toY(oz), 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      const px = toX(pos.x - this.customOrigin.x);
      const py = toY(pos.z - this.customOrigin.z);
      ctx.save(); ctx.translate(px, py); ctx.rotate(-yaw + Math.PI);
      ctx.fillStyle = '#6ef0c8';
      ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(4.5, 5); ctx.lineTo(-4.5, 5); ctx.closePath(); ctx.fill();
      ctx.restore();
      return;
    }

    if (in4D) {
      const cx = w / 2, cy = h / 2;
      ctx.strokeStyle = 'rgba(82, 242, 255, 0.55)';
      [72, 48, 24].forEach((r) => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); });
      ctx.fillStyle = '#7df9ff';
      ctx.font = '600 10px "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('4D 超立方體星殿', cx, 16);
      const px = cx + (pos.x / 30) * 72, py = cy + (pos.z / 30) * 72;
      ctx.save(); ctx.translate(px, py); ctx.rotate(-yaw + Math.PI);
      ctx.fillStyle = '#ffdf7a';
      ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(4.5, 5); ctx.lineTo(-4.5, 5); ctx.closePath(); ctx.fill();
      ctx.restore();
      return;
    }

    const toMX = (x) => 10 + ((x + 50) / 100) * (w - 20);
    const toMY = (z) => 10 + ((z + 45) / 90) * (h - 20);
    ctx.strokeStyle = 'rgba(212, 192, 152, 0.55)';
    ctx.strokeRect(toMX(-50), toMY(-45), toMX(50) - toMX(-50), toMY(45) - toMY(-45));

    const drawRoom = (x1, z1, x2, z2, fill, label) => {
      const rx = toMX(x1), ry = toMY(z1), rw = toMX(x2) - rx, rh = toMY(z2) - ry;
      ctx.fillStyle = fill; ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.strokeRect(rx, ry, rw, rh);
      ctx.fillStyle = '#f5efe6'; ctx.font = '600 9.5px "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'center'; ctx.fillText(label, rx + rw / 2, ry + rh / 2 + 3);
    };

    if (!is2F) {
      drawRoom(-49, -10, -20, 36, 'rgba(60, 110, 220, 0.35)', '外太空模擬');
      drawRoom(20, -10, 49, 36, 'rgba(210, 95, 55, 0.38)', '火星模擬室');
      drawRoom(-18, -44, 18, -12, 'rgba(240, 200, 100, 0.28)', 'Quantum AI');
      drawRoom(-16, 12, 16, 43, 'rgba(212, 170, 115, 0.24)', 'Google 大廳');
    } else {
      drawRoom(-48, -42, -16, -8, 'rgba(212, 192, 152, 0.32)', '雙宇宙');
      drawRoom(16, -42, 48, -8, 'rgba(110, 240, 200, 0.28)', 'Grok');
      drawRoom(-48, 8, -16, 42, 'rgba(110, 200, 255, 0.28)', 'Vance');
      drawRoom(16, 8, 48, 42, 'rgba(175, 130, 255, 0.32)', '特斯拉工坊');
      drawRoom(-12, 10, 12, 34, 'rgba(10, 14, 24, 0.7)', '挑高中庭');
    }

    ctx.save();
    ctx.translate(toMX(pos.x), toMY(pos.z));
    ctx.rotate(-yaw + Math.PI);
    ctx.fillStyle = '#6ef0c8';
    ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(4.5, 5); ctx.lineTo(-4.5, 5); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}
