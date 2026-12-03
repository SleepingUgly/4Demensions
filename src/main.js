import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createSharedMaterials } from './materials.js';
import { buildFloor1 } from './zones/floor1.js';
import { buildFloor2 } from './zones/floor2.js';
import { buildWorld4D, WORLD_4D_Y } from './zones/world4d.js';
import { createPlayerAvatar, buildNPCs } from './entities.js';
import { PlayerController } from './controller.js';
import { HUDManager } from './hud.js';

// 1. Renderer & Scene Setup (Photorealistic PBR + PMREM Environment Reflections)
const container = document.getElementById('canvas-container');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xd8e4ef, 0.0032);

// Generate physically-based architectural environment map so steel, gold, glass & terrazzo reflect realistically!
const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environment = envTex;
pmrem.dispose();

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 480);

// 2. Global Lighting (Realistic Google Bay View Clerestory Daylight + Dynamic Zone Adaptation)
const hemiLight = new THREE.HemisphereLight(0xf3f7fc, 0xc8baa6, 0.92);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff4e0, 1.55);
sunLight.position.set(42, 78, 52);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.bias = -0.0005;
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 180;
const d = 64;
sunLight.shadow.camera.left = -d;
sunLight.shadow.camera.right = d;
sunLight.shadow.camera.top = d;
sunLight.shadow.camera.bottom = -d;
scene.add(sunLight);

const atriumFill = new THREE.PointLight(0xfff1d6, 36, 68);
atriumFill.position.set(0, 22, 22);
scene.add(atriumFill);

// 3. Build World Geometry (1F + 2F + 4D Hyper-World + NPCs)
const mats = createSharedMaterials();
const f1 = buildFloor1(scene, mats);
const f2 = buildFloor2(scene, mats);
const w4d = buildWorld4D(scene, mats);
const npcs = buildNPCs(scene);

const animators = [...f1.animators, ...f2.animators, ...w4d.animators, ...npcs.animators];
const interactables = [...f1.interactables, ...f2.interactables, ...w4d.interactables, ...npcs.interactables];

// 4. Build Player Avatar & Controller
const playerAvatar = createPlayerAvatar();
scene.add(playerAvatar.root);
const controller = new PlayerController(camera, renderer.domElement, playerAvatar);

// 5. Build HUD & Interaction Context
const hud = new HUDManager(
  (x, y, z, yaw, label) => {
    controller.teleportTo(x, y, z, yaw);
    hud.showToast(`🚀 已傳送至：${label}`);
  },
  () => controller.toggleViewMode()
);

const interactionContext = {
  showToast: (msg) => hud.showToast(msg),
  openDialogue: (data) => hud.openDialogue(data),
  openBridgeModal: () => hud.openBridgeModal(),
  teleportTo: (x, y, z, label) => {
    controller.teleportTo(x, y, z, Math.PI);
    hud.showToast(`🚀 已抵達：${label}`);
  },
  rideElevator: (targetFloor) => {
    hud.showToast(targetFloor === 2 ? '🛗 全景觀光電梯上升中 → 前往 2F 研究員層...' : '🛗 全景觀光電梯下降中 → 返回 1F 登月大廳...');
    controller.startElevatorRide(targetFloor, () => {
      hud.showToast(targetFloor === 2 ? '✨ 已抵達 2F 研究員專屬層！' : '🏛️ 已抵達 1F 中央挑高登月大廳！');
    });
  },
  enter4DWorld: () => {
    controller.teleportTo(0, WORLD_4D_Y, 14, Math.PI);
    hud.showToast('🌀 維度躍遷完成！你已從 3D 世界步入「4D 超維度世界」— 按 Q / R 沿第 4 維度 W 軸移動！');
  },
  exit4DWorld: () => {
    controller.teleportTo(-9, 0, 22, -Math.PI / 2);
    hud.showToast('🏛️ 已安全返回 3D Google X 登月研究總部！');
  },
};

// 4D W-Axis HUD Controls Wiring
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

// Keyboard shortcuts for V (view mode) and E (interact / dialogue advance)
window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyV') {
    const fp = controller.toggleViewMode();
    hud.setViewModeText(fp);
  } else if (e.code === 'KeyE') {
    if (hud.isDialogueOpen()) {
      hud.advanceDialogue();
    } else if (activeInteractable) {
      activeInteractable.onInteract(interactionContext);
    }
  } else if (e.code === 'Escape') {
    hud.closeDialogue();
    hud.closeBridgeModal();
  }
});

// Check URL params for AI Studio handoff
const params = new URLSearchParams(window.location.search);
if (params.get('from') === 'aistudio') {
  hud.showToast('✨ 歡迎從 AI Studio 室外園區進入 Google X 登月研究總部！');
}

// 6. Dynamic Lighting Mood Based on Current Room
const targetFogColor = new THREE.Color(0xd8e8f5);
function updateZoneLighting(pos, dt) {
  let hemiTarget = 0.92;
  let sunTarget = 1.55;

  if (pos.y < -50) {
    // Inside the 4D Hyper-World!
    hemiTarget = 0.32;
    sunTarget = 0.18;
    targetFogColor.setHex(0x070a1c);
  } else if (pos.y < 7.5 && pos.x < -20 && pos.z > -10 && pos.z < 36) {
    // Inside Virtual Outer Space Chamber -> Dark cosmic immersion!
    hemiTarget = 0.22;
    sunTarget = 0.15;
    targetFogColor.setHex(0x050918);
  } else if (pos.y < 7.5 && pos.x > 20 && pos.z > -10 && pos.z < 36) {
    // Inside Mars Habitat -> Warm Martian amber!
    hemiTarget = 0.55;
    sunTarget = 0.45;
    targetFogColor.setHex(0x4a2012);
  } else if (pos.y < 7.5 && pos.z < -12) {
    // Inside Quantum AI Core -> Sleek cool cryogenic glow
    hemiTarget = 0.68;
    sunTarget = 0.55;
    targetFogColor.setHex(0x132238);
  } else {
    // Realistic Google Bay View soaring daylight
    hemiTarget = 0.92;
    sunTarget = 1.55;
    targetFogColor.setHex(0xd8e4ef);
  }

  const k = Math.min(1, dt * 3.5);
  hemiLight.intensity += (hemiTarget - hemiLight.intensity) * k;
  sunLight.intensity += (sunTarget - sunLight.intensity) * k;
  scene.fog.color.lerp(targetFogColor, k);
}

// 7. Resize Handler
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// 8. Main Animation Loop
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  controller.update(dt, elapsed, hud.isDialogueOpen());

  // 4D W-Axis keyboard navigation (Q / R) & live HUD panel sync when inside 4D World
  const in4D = controller.position.y < -50;
  if (simControlsEl) {
    simControlsEl.classList.toggle('hidden', !in4D);
  }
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

  // Run all room & NPC animations
  for (let i = 0; i < animators.length; i++) {
    animators[i](elapsed, dt, controller.position);
  }

  // Find nearest interactable
  let nearest = null;
  let bestDist = Infinity;
  const p = controller.position;
  for (const item of interactables) {
    const dist = p.distanceTo(item.position);
    if (dist < item.radius && dist < bestDist) {
      bestDist = dist;
      nearest = item;
    }
  }
  activeInteractable = nearest;
  hud.setInteractPrompt(nearest ? nearest.prompt : null);

  // Update HUD & Dynamic Lighting
  hud.update(p, controller.yaw);
  updateZoneLighting(p, dt);

  renderer.render(scene, camera);
}

animate();
