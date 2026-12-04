import * as THREE from 'three';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

import { createArchitecturalMaterials, createFloatingEPromptTexture } from './engine/materials.js';
import { buildGoogleXCampus } from './engine/architecture.js';
import { buildWorld4D, WORLD_4D_Y } from './engine/world4d.js';
import { Floorplan3DEditor } from './engine/floorplan3d.js';
import { createPlayerAvatar, buildNPCs } from './engine/characters.js';
import { PlayerController } from './engine/controller.js';
import { HUDManager } from './engine/hud.js';

// 1. Razor-Sharp, Crisp WebGL Renderer (Zero Fog Haze, Zero Washed-Out Bloom!)
const container = document.getElementById('canvas-container');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.9;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
// Zero fog in 3D campus so every architectural edge & material stays crystal-clear!
scene.fog = null;

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 600);

// 2. Crystal-Clear California Blue Sky (Low turbidity & Mie so it's never hazy!)
const sky = new Sky();
sky.scale.setScalar(500);
scene.add(sky);
const skyUniforms = sky.material.uniforms;
skyUniforms['turbidity'].value = 1.6;
skyUniforms['rayleigh'].value = 1.15;
skyUniforms['mieCoefficient'].value = 0.001;
skyUniforms['mieDirectionalG'].value = 0.78;
const sunVec = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(58), THREE.MathUtils.degToRad(36));
skyUniforms['sunPosition'].value.copy(sunVec);

// 3. Subtle PMREM Architectural Environment Map for Clean Specular Highlights
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
pmrem.dispose();

// 4. Crisp High-Contrast Architectural Lighting (Clear Shadows, Zero Washout)
const hemiLight = new THREE.HemisphereLight(0xeef5ff, 0x9e9284, 0.72);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff6e8, 1.85);
sunLight.position.copy(sunVec).multiplyScalar(95);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.bias = -0.0004;
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 210;
const d = 66;
sunLight.shadow.camera.left = -d;
sunLight.shadow.camera.right = d;
sunLight.shadow.camera.top = d;
sunLight.shadow.camera.bottom = -d;
scene.add(sunLight);

const atriumFill = new THREE.PointLight(0xfff3de, 18, 60);
atriumFill.position.set(0, 22, 22);
scene.add(atriumFill);

// 6. Build Entire World from Scratch (Google X Pavilion + 4D Hyper-World + NPCs)
const mats = createArchitecturalMaterials();
const campus = buildGoogleXCampus(scene, mats);
const w4d = buildWorld4D(scene, mats);
const npcs = buildNPCs(scene);

const animators = [...campus.animators, ...w4d.animators, ...npcs.animators];
const interactables = [...campus.interactables, ...w4d.interactables, ...npcs.interactables];

// 7. Player Avatar, Controller & HUD
const playerAvatar = createPlayerAvatar();
scene.add(playerAvatar.root);
const controller = new PlayerController(camera, renderer.domElement, playerAvatar);

const hud = new HUDManager(
  (x, y, z, yaw, label) => {
    controller.teleportTo(x, y, z, yaw);
    hud.showToast(`🚀 已傳送至：${label}`);
  },
  () => controller.toggleViewMode()
);

// Initialize Interactive 2D-to-3D Floorplan Editor Module
const floorplanEditor = new Floorplan3DEditor(scene, mats, {
  onCollidersChanged: (colliders) => controller.setCustomColliders(colliders),
  onFloorplanUpdated: (data, origin) => hud.setCustomFloorplan(data, origin),
  onEnterIsometric: (cx, cz) => {
    controller.enterIsometricPreview(cx, cz);
    hud.showToast('🧊 已切換至 2.5D 等距視角預覽（拖曳滑鼠可環繞檢視，滾輪縮放）');
  },
  onWalkInside: (cx, cz) => {
    controller.teleportTo(cx, 0, cz, Math.PI);
    hud.showToast('🚶 已傳送進入自訂 3D 空間！可用 WASD 漫遊並測試牆壁碰撞');
  },
  showToast: (msg) => hud.showToast(msg),
});

const interactionContext = {
  showToast: (msg) => hud.showToast(msg),
  openDialogue: (data) => hud.openDialogue(data),
  openBridgeModal: () => hud.openBridgeModal(),
  rideElevator: (targetFloor) => {
    hud.showToast(targetFloor === 2 ? '🛗 全景玻璃電梯上升中 → 2F 研究員專屬層...' : '🛗 全景玻璃電梯下降中 → 1F Google X 大廳...');
    controller.startElevatorRide(targetFloor, () => {
      hud.showToast(targetFloor === 2 ? '✨ 已抵達 2F 研究員專屬層！' : '🏛️ 已抵達 1F Google X 登月大廳！');
    });
  },
  enter4DWorld: () => {
    controller.teleportTo(0, WORLD_4D_Y, 14, Math.PI);
    hud.showToast('🌀 維度躍遷完成！你已步入「4D 超維度世界」— 按 Q / R 沿第 4 維度移動！');
  },
  exit4DWorld: () => {
    controller.teleportTo(-9, 0, 22, -Math.PI / 2);
    hud.showToast('🏛️ 已返回 3D Google X 登月總部！');
  },
  openVirtualScreen: (tab = 'telemetry') => openVirtualScreen(tab),
};

// =========================================================================
// GIANT INTERACTIVE VIRTUAL SCREEN & 3D MONITOR CLICK RAYCASTER
// =========================================================================
const vModalEl = document.getElementById('virtual-terminal-modal');
const vClockEl = document.getElementById('vscreen-clock');
const vMemoInput = document.getElementById('vmemo-input');
const vMemoListEl = document.getElementById('vmemo-custom-list');
const MEMO_KEY = 'gx_moonshot_memos_v1';

function switchVirtualTab(tabName) {
  document.querySelectorAll('.vscreen-tab').forEach((b) => {
    b.classList.toggle('active', b.dataset.vtab === tabName);
  });
  document.querySelectorAll('.vscreen-pane').forEach((p) => {
    p.classList.toggle('hidden', p.id !== `vtab-${tabName}`);
  });
}

function renderCustomMemos() {
  if (!vMemoListEl) return;
  let notes = [];
  try { notes = JSON.parse(localStorage.getItem(MEMO_KEY) || '[]'); } catch (_) {}
  vMemoListEl.innerHTML = '';
  notes.forEach((text, idx) => {
    const row = document.createElement('div');
    row.className = 'vmemo-note';
    row.innerHTML = `<span>📌 ${text}</span><button class="vmemo-del" title="刪除">✕</button>`;
    row.querySelector('.vmemo-del').addEventListener('click', () => {
      notes.splice(idx, 1);
      localStorage.setItem(MEMO_KEY, JSON.stringify(notes));
      renderCustomMemos();
    });
    vMemoListEl.appendChild(row);
  });
}

function openVirtualScreen(defaultTab = 'telemetry') {
  if (!vModalEl) return;
  switchVirtualTab(defaultTab);
  renderCustomMemos();
  vModalEl.classList.remove('hidden');
}

function closeVirtualScreen() {
  vModalEl?.classList.add('hidden');
}

document.getElementById('btn-close-vscreen')?.addEventListener('click', closeVirtualScreen);
document.querySelectorAll('.vscreen-tab').forEach((btn) => {
  btn.addEventListener('click', () => switchVirtualTab(btn.dataset.vtab));
});
document.getElementById('btn-vmemo-add')?.addEventListener('click', () => {
  const val = vMemoInput?.value.trim();
  if (!val) return;
  let notes = [];
  try { notes = JSON.parse(localStorage.getItem(MEMO_KEY) || '[]'); } catch (_) {}
  notes.unshift(val);
  localStorage.setItem(MEMO_KEY, JSON.stringify(notes));
  vMemoInput.value = '';
  renderCustomMemos();
  hud.showToast('📌 已將重要事項儲存到總部全息大螢幕！');
});
document.getElementById('vact-enter-4d')?.addEventListener('click', () => { closeVirtualScreen(); interactionContext.enter4DWorld(); });
document.getElementById('vact-open-fp')?.addEventListener('click', () => { closeVirtualScreen(); floorplanEditor.togglePanel(); });
document.getElementById('vact-earth')?.addEventListener('click', () => {
  window.open('https://earth.google.com/web/search/taiwan/@23.48007685,96.87809599,-30209.96056268a,60120549.73766327d,35y,0.00006398h,0t,0r/data=CiwiJgokCb1anhxn-jHAEWSoJoaEtkvAGWaVwlHRMl9AIX4_SvxVumTAQgIIAToDCgEwQgIIAA?hl=zh-TW&authuser=0', '_blank', 'noopener,noreferrer');
});
document.getElementById('vact-bridge')?.addEventListener('click', () => { closeVirtualScreen(); hud.openBridgeModal(); });
document.getElementById('vact-tesla')?.addEventListener('click', () => { closeVirtualScreen(); controller.teleportTo(22, 11, 24, Math.PI / 2); });
document.getElementById('vact-quantum')?.addEventListener('click', () => { closeVirtualScreen(); controller.teleportTo(0, 0, -16, Math.PI); });

// Update virtual screen live clock every second
setInterval(() => {
  if (vClockEl) vClockEl.textContent = new Date().toLocaleTimeString('zh-TW', { hour12: false });
}, 1000);

// 3D Raycaster: Clicking directly on ANY 3D computer monitor pops open the Giant Virtual Command Screen!
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
let downPos = { x: 0, y: 0 };

renderer.domElement.addEventListener('mousedown', (e) => {
  downPos = { x: e.clientX, y: e.clientY };
});
renderer.domElement.addEventListener('mouseup', (e) => {
  if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return; // Ignore camera drags
  const rect = renderer.domElement.getBoundingClientRect();
  pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointerNDC, camera);
  const hits = raycaster.intersectObjects(campus.clickableScreens || [], false);
  if (hits.length > 0 && hits[0].distance < 22) {
    const tab = hits[0].object.userData?.defaultTab || 'telemetry';
    window.onObjectInteract('reception-terminal', {
      id: 'reception-terminal',
      prompt: '開啟 Google X 全息主控大螢幕',
      position: hits[0].point,
      onInteract: () => openVirtualScreen(tab),
    });
  }
});

// 4D W-Axis HUD Controls
const simControlsEl = document.getElementById('sim-controls');
const wSliderEl = document.getElementById('w-axis-slider');
const wValueEl = document.getElementById('w-axis-value');
const btnWDrift = document.getElementById('btn-w-drift');
const btnExit4D = document.getElementById('btn-exit-4d');

wSliderEl?.addEventListener('input', () => {
  w4d.state4D.autoDrift = false;
  w4d.state4D.wCoord = parseFloat(wSliderEl.value);
  if (btnWDrift) btnWDrift.textContent = '✨ 開啟自動 W 軸漂移';
});
btnWDrift?.addEventListener('click', () => {
  w4d.state4D.autoDrift = !w4d.state4D.autoDrift;
  btnWDrift.textContent = w4d.state4D.autoDrift ? '⏸️ 暫停自動 W 軸漂移' : '✨ 開啟自動 W 軸漂移';
});
btnExit4D?.addEventListener('click', () => interactionContext.exit4DWorld());

let activeInteractable = null;

// =========================================================================
// 1. IN-WORLD 3D FLOATING [E] INTERACTION BADGE SPRITE
// =========================================================================
const floatingBadgeMat = new THREE.SpriteMaterial({ transparent: true, depthTest: false });
const floatingBadge = new THREE.Sprite(floatingBadgeMat);
floatingBadge.scale.set(3.2, 0.64, 1);
floatingBadge.visible = false;
floatingBadge.renderOrder = 999;
scene.add(floatingBadge);
let lastBadgeId = null;

// =========================================================================
// 2. UNIFIED AI STUDIO INTERACTION HOOK: window.onObjectInteract(objectId)
// =========================================================================
// All E-key object & NPC interactions pass through this single unified API so
// Google AI Studio can hook directly into it to trigger character narration or story!
let externalAIStudioHandler = null;
window.setAIStudioInteractHandler = (fn) => {
  externalAIStudioHandler = typeof fn === 'function' ? fn : null;
};

window.onObjectInteract = (objectId, itemOverride = null) => {
  const item = itemOverride || interactables.find((it) => it.id === objectId);
  const payload = {
    type: 'GOOGLE_X_OBJECT_INTERACT',
    objectId,
    label: item?.prompt || objectId,
    position: item ? { x: item.position.x, y: item.position.y, z: item.position.z } : null,
    timestamp: Date.now(),
  };

  // Notify parent Google AI Studio window if embedded via iframe
  if (window.parent && window.parent !== window) {
    window.parent.postMessage(payload, '*');
  }
  // Invoke custom registered handler if present
  if (externalAIStudioHandler) {
    try { externalAIStudioHandler(objectId, payload); } catch (_) {}
  }
  // Execute built-in local 3D interaction
  if (item && typeof item.onInteract === 'function') {
    item.onInteract(interactionContext);
  }
};

window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyV') {
    hud.setViewModeText(controller.toggleViewMode());
  } else if (e.code === 'KeyE') {
    if (hud.isDialogueOpen()) hud.advanceDialogue();
    else if (activeInteractable) window.onObjectInteract(activeInteractable.id, activeInteractable);
  } else if (e.code === 'Escape') {
    hud.closeDialogue();
    hud.closeBridgeModal();
    closeVirtualScreen();
  }
});

// Dynamic Crisp Zone Lighting (Zero Fog!)
function updateZoneAtmosphere(pos, dt) {
  let hemiT = 0.72, sunT = 1.85;
  if (pos.y < -50) {
    hemiT = 0.25; sunT = 0.12;
  } else if (pos.y < 8 && pos.x < -20 && pos.z > -10 && pos.z < 36) {
    hemiT = 0.18; sunT = 0.1;
  } else if (pos.y < 8 && pos.x > 20 && pos.z > -10 && pos.z < 36) {
    hemiT = 0.45; sunT = 0.35;
  } else if (pos.y < 8 && pos.z < -12) {
    hemiT = 0.58; sunT = 0.45;
  }
  const k = Math.min(1, dt * 3.5);
  hemiLight.intensity += (hemiT - hemiLight.intensity) * k;
  sunLight.intensity += (sunT - sunLight.intensity) * k;
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  controller.update(dt, elapsed, hud.isDialogueOpen());

  const in4D = controller.position.y < -50;
  simControlsEl?.classList.toggle('hidden', !in4D);
  if (in4D) {
    if (controller.keys['KeyQ']) {
      w4d.state4D.autoDrift = false;
      w4d.state4D.wCoord = THREE.MathUtils.clamp(w4d.state4D.wCoord - dt * 1.4, -2.5, 2.5);
    }
    if (controller.keys['KeyR']) {
      w4d.state4D.autoDrift = false;
      w4d.state4D.wCoord = THREE.MathUtils.clamp(w4d.state4D.wCoord + dt * 1.4, -2.5, 2.5);
    }
    if (wValueEl) wValueEl.textContent = `W = ${w4d.state4D.wCoord >= 0 ? '+' : ''}${w4d.state4D.wCoord.toFixed(2)}`;
    if (wSliderEl) wSliderEl.value = w4d.state4D.wCoord.toFixed(2);
  }

  for (let i = 0; i < animators.length; i++) animators[i](elapsed, dt, controller.position);
  floorplanEditor.update(elapsed);

  let nearest = null, bestDist = Infinity;
  const p = controller.position;
  for (const item of interactables) {
    const dist = p.distanceTo(item.position);
    if (dist < item.radius && dist < bestDist) { bestDist = dist; nearest = item; }
  }
  activeInteractable = nearest;
  hud.setInteractPrompt(nearest ? nearest.prompt : null);

  // Update 3D floating [E] badge right above the nearest interactable object
  if (nearest && !hud.isDialogueOpen()) {
    if (lastBadgeId !== nearest.id) {
      lastBadgeId = nearest.id;
      if (floatingBadgeMat.map) floatingBadgeMat.map.dispose();
      floatingBadgeMat.map = createFloatingEPromptTexture(nearest.prompt);
      floatingBadgeMat.needsUpdate = true;
    }
    floatingBadge.visible = true;
    floatingBadge.position.set(
      nearest.position.x,
      nearest.position.y + 1.45 + Math.sin(elapsed * 3.0) * 0.08,
      nearest.position.z
    );
  } else {
    floatingBadge.visible = false;
  }

  hud.update(p, controller.yaw);
  updateZoneAtmosphere(p, dt);

  renderer.render(scene, camera);
}

animate();
