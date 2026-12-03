import * as THREE from 'three';
import { createSharedMaterials } from './materials.js';
import { buildFloor1 } from './zones/floor1.js';
import { buildFloor2 } from './zones/floor2.js';
import { createPlayerAvatar, buildNPCs } from './entities.js';
import { PlayerController } from './controller.js';
import { HUDManager } from './hud.js';

// 1. Renderer & Scene Setup
const container = document.getElementById('canvas-container');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xd8e8f5, 0.0042);

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 450);

// 2. Global Lighting (Warm Ivory Futurism Daylight + Dynamic Zone Adaptation)
const hemiLight = new THREE.HemisphereLight(0xf6f9ff, 0xd9cbb8, 1.05);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff5e4, 1.35);
sunLight.position.set(35, 62, 48);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 160;
const d = 60;
sunLight.shadow.camera.left = -d;
sunLight.shadow.camera.right = d;
sunLight.shadow.camera.top = d;
sunLight.shadow.camera.bottom = -d;
scene.add(sunLight);

const atriumFill = new THREE.PointLight(0xfff2dc, 28, 55);
atriumFill.position.set(0, 14, 22);
scene.add(atriumFill);

// 3. Build World Geometry (1F + 2F + NPCs)
const mats = createSharedMaterials();
const f1 = buildFloor1(scene, mats);
const f2 = buildFloor2(scene, mats);
const npcs = buildNPCs(scene);

const animators = [...f1.animators, ...f2.animators, ...npcs.animators];
const interactables = [...f1.interactables, ...f2.interactables, ...npcs.interactables];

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
};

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
  let hemiTarget = 1.05;
  let sunTarget = 1.35;

  if (pos.y < 7.5 && pos.x < -20 && pos.z > -10 && pos.z < 36) {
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
    hemiTarget = 0.72;
    sunTarget = 0.65;
    targetFogColor.setHex(0x132238);
  } else {
    // Bright Warm Ivory Futurism daylight
    hemiTarget = 1.08;
    sunTarget = 1.35;
    targetFogColor.setHex(0xd8e8f5);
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
