import * as THREE from 'three';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import { createArchitecturalMaterials } from './engine/materials.js';
import { buildGoogleXCampus } from './engine/architecture.js';
import { buildWorld4D, WORLD_4D_Y } from './engine/world4d.js';
import { createPlayerAvatar, buildNPCs } from './engine/characters.js';
import { PlayerController } from './engine/controller.js';
import { HUDManager } from './engine/hud.js';

// 1. Photorealistic WebGL Renderer + ACES Filmic Tone Mapping
const container = document.getElementById('canvas-container');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.96;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xd5e2ef, 0.0028);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 600);

// 2. Physically-Based Atmospheric Sky Shader (Rayleigh + Mie Scattering!)
const sky = new Sky();
sky.scale.setScalar(500);
scene.add(sky);
const skyUniforms = sky.material.uniforms;
skyUniforms['turbidity'].value = 4.2;
skyUniforms['rayleigh'].value = 1.65;
skyUniforms['mieCoefficient'].value = 0.004;
skyUniforms['mieDirectionalG'].value = 0.82;
const sunVec = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(62), THREE.MathUtils.degToRad(38));
skyUniforms['sunPosition'].value.copy(sunVec);

// 3. PMREM Architectural Environment Map for Real Clearcoat, Glass & Brushed Metal Reflections
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
pmrem.dispose();

// 4. Cinematic Post-Processing Pipeline (RenderPass + Subtle UnrealBloomPass + OutputPass)
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.34, // Subtle architectural bloom strength
  0.45, // Smooth bloom radius
  0.88  // High threshold so only LEDs, sunlight glints, Tesla arcs & 4D Tesseract glow!
);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// 5. Realistic Architectural Lighting
const hemiLight = new THREE.HemisphereLight(0xf2f7ff, 0xbcaea0, 0.88);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff5e4, 1.65);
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

const atriumFill = new THREE.PointLight(0xfff0d4, 34, 65);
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
};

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

window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyV') {
    hud.setViewModeText(controller.toggleViewMode());
  } else if (e.code === 'KeyE') {
    if (hud.isDialogueOpen()) hud.advanceDialogue();
    else if (activeInteractable) activeInteractable.onInteract(interactionContext);
  } else if (e.code === 'Escape') {
    hud.closeDialogue();
    hud.closeBridgeModal();
  }
});

// Dynamic Zone Lighting & Bloom Adaptation
const targetFog = new THREE.Color(0xd5e2ef);
function updateZoneAtmosphere(pos, dt) {
  let hemiT = 0.88, sunT = 1.65, bloomT = 0.32;
  if (pos.y < -50) {
    hemiT = 0.28; sunT = 0.14; bloomT = 0.62;
    targetFog.setHex(0x050816);
  } else if (pos.y < 8 && pos.x < -20 && pos.z > -10 && pos.z < 36) {
    hemiT = 0.2; sunT = 0.12; bloomT = 0.55;
    targetFog.setHex(0x040714);
  } else if (pos.y < 8 && pos.x > 20 && pos.z > -10 && pos.z < 36) {
    hemiT = 0.5; sunT = 0.4; bloomT = 0.38;
    targetFog.setHex(0x451e10);
  } else if (pos.y < 8 && pos.z < -12) {
    hemiT = 0.65; sunT = 0.5; bloomT = 0.45;
    targetFog.setHex(0x112036);
  } else {
    targetFog.setHex(0xd5e2ef);
  }
  const k = Math.min(1, dt * 3.5);
  hemiLight.intensity += (hemiT - hemiLight.intensity) * k;
  sunLight.intensity += (sunT - sunLight.intensity) * k;
  bloomPass.strength += (bloomT - bloomPass.strength) * k;
  scene.fog.color.lerp(targetFog, k);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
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

  let nearest = null, bestDist = Infinity;
  const p = controller.position;
  for (const item of interactables) {
    const dist = p.distanceTo(item.position);
    if (dist < item.radius && dist < bestDist) { bestDist = dist; nearest = item; }
  }
  activeInteractable = nearest;
  hud.setInteractPrompt(nearest ? nearest.prompt : null);

  hud.update(p, controller.yaw);
  updateZoneAtmosphere(p, dt);

  composer.render();
}

animate();
