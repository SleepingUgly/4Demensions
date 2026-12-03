import * as THREE from 'three';
import { FLOOR2_Y } from './architecture.js';
import { WORLD_4D_Y } from './world4d.js';

export class PlayerController {
  constructor(camera, domElement, avatar) {
    this.camera = camera;
    this.domElement = domElement;
    this.avatar = avatar;

    this.position = new THREE.Vector3(0, 0, 35);
    this.velocityY = 0;
    this.isGrounded = true;
    this.yaw = Math.PI;
    this.pitch = 0.18;
    this.zoom = 6.8;
    this.firstPerson = false;

    this.keys = {};
    this.isDragging = false;
    this.lastX = 0;
    this.lastY = 0;
    this.elevatorRide = null;
    this.customColliders = [];
    this.isometricTarget = null;
    this.isoAngle = 0.78;
    this.isoDist = 22;

    this._bindEvents();
  }

  _bindEvents() {
    window.addEventListener('keydown', (e) => { this.keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });

    this.domElement.addEventListener('mousedown', (e) => {
      if (e.button === 0 || e.button === 2) {
        this.isDragging = true;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
      }
    });
    window.addEventListener('mouseup', () => { this.isDragging = false; });
    window.addEventListener('mousemove', (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastX;
      const dy = e.clientY - this.lastY;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      if (this.isometricTarget) {
        this.isoAngle -= dx * 0.006;
      } else {
        this.yaw -= dx * 0.0052;
        this.pitch = THREE.MathUtils.clamp(this.pitch + dy * 0.0042, -0.45, 1.0);
      }
    });
    this.domElement.addEventListener('wheel', (e) => {
      if (this.isometricTarget) {
        this.isoDist = THREE.MathUtils.clamp(this.isoDist + e.deltaY * 0.015, 10, 42);
      } else {
        this.zoom = THREE.MathUtils.clamp(this.zoom + e.deltaY * 0.0045, 3.0, 15.0);
      }
    }, { passive: true });
    this.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  toggleViewMode() {
    this.firstPerson = !this.firstPerson;
    this.avatar.root.visible = !this.firstPerson;
    return this.firstPerson;
  }

  setCustomColliders(list) {
    this.customColliders = list || [];
  }

  enterIsometricPreview(cx, cz) {
    this.isometricTarget = new THREE.Vector3(cx, 1.2, cz);
    this.isoDist = 22;
  }

  exitIsometricPreview() {
    this.isometricTarget = null;
  }

  _hitsCustomWall(px, pz) {
    const minDist = 0.55;
    for (const c of this.customColliders) {
      const dx = c.x2 - c.x1, dz = c.z2 - c.z1;
      const lenSq = dx * dx + dz * dz;
      if (lenSq < 0.0001) continue;
      const t = THREE.MathUtils.clamp(((px - c.x1) * dx + (pz - c.z1) * dz) / lenSq, 0, 1);
      const nearX = c.x1 + dx * t;
      const nearZ = c.z1 + dz * t;
      if (Math.hypot(px - nearX, pz - nearZ) < minDist) return true;
    }
    return false;
  }

  teleportTo(x, y, z, yaw = Math.PI) {
    this.isometricTarget = null;
    this.elevatorRide = null;
    this.position.set(x, y, z);
    this.velocityY = 0;
    this.isGrounded = true;
    this.yaw = yaw;
  }

  startElevatorRide(targetFloor, onArrive) {
    const startY = this.position.y >= 5.5 ? FLOOR2_Y : 0;
    const endY = targetFloor === 2 ? FLOOR2_Y : 0;
    this.position.set(0, startY, 6);
    this.yaw = 0; // Face South into the soaring 32m atrium during elevator ride
    this.velocityY = 0;
    this.elevatorRide = { startY, endY, elapsed: 0, duration: 1.9, onArrive };
  }

  _getFloorHeight(x, z, curY) {
    if (curY < -50) return WORLD_4D_Y;
    if (curY >= 8.0) {
      const inAtriumVoid = Math.abs(x) < 11.7 && z > 10.3 && z < 33.7;
      if (!inAtriumVoid) return FLOOR2_Y;
    }
    return 0;
  }

  update(dt, elapsed, paused = false) {
    // 2.5D Isometric Overview Camera Mode for Floorplan-to-3D Preview
    if (this.isometricTarget) {
      const t = this.isometricTarget;
      const cx = t.x + Math.cos(this.isoAngle) * this.isoDist;
      const cz = t.z + Math.sin(this.isoAngle) * this.isoDist;
      const cy = this.isoDist * 0.85;
      this.camera.position.lerp(new THREE.Vector3(cx, cy, cz), Math.min(1, dt * 8));
      this.camera.lookAt(t.x, t.y, t.z);
      return;
    }

    let moveSpeed = 0;

    if (this.elevatorRide) {
      this.elevatorRide.elapsed += dt;
      const u = Math.min(1, this.elevatorRide.elapsed / this.elevatorRide.duration);
      const ease = u * u * (3 - 2 * u);
      this.position.set(0, this.elevatorRide.startY + (this.elevatorRide.endY - this.elevatorRide.startY) * ease, 6);
      this.avatar.root.position.copy(this.position);
      this.avatar.animate(elapsed, 0);
      if (u >= 1) {
        const cb = this.elevatorRide.onArrive;
        this.position.set(0, this.elevatorRide.endY, 9.2);
        this.elevatorRide = null;
        if (cb) cb();
      }
      this._updateCamera(dt);
      return;
    }

    if (!paused) {
      const forward = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
      const right = new THREE.Vector3(-Math.cos(this.yaw), 0, Math.sin(this.yaw));
      const move = new THREE.Vector3();
      if (this.keys['KeyW'] || this.keys['ArrowUp']) move.add(forward);
      if (this.keys['KeyS'] || this.keys['ArrowDown']) move.sub(forward);
      if (this.keys['KeyA'] || this.keys['ArrowLeft']) move.sub(right);
      if (this.keys['KeyD'] || this.keys['ArrowRight']) move.add(right);

      const sprint = this.keys['ShiftLeft'] || this.keys['ShiftRight'];
      const speed = sprint ? 16 : 9.5;

      if (move.lengthSq() > 0.001) {
        move.normalize();
        const in4D = this.position.y < -50;
        let nx = this.position.x + move.x * speed * dt;
        let nz = this.position.z + move.z * speed * dt;

        if (in4D) {
          const r = Math.hypot(nx, nz);
          if (r > 26.5) { nx = (nx / r) * 26.5; nz = (nz / r) * 26.5; }
          this.position.x = nx;
          this.position.z = nz;
        } else if (this.position.x > 55) {
          // Inside Custom 2D-to-3D Expansion Zone (X: 82..108, Z: -13..13) with real wall collision!
          nx = THREE.MathUtils.clamp(nx, 82.5, 107.5);
          nz = THREE.MathUtils.clamp(nz, -12.5, 12.5);
          if (!this._hitsCustomWall(nx, this.position.z)) this.position.x = nx;
          if (!this._hitsCustomWall(this.position.x, nz)) this.position.z = nz;
        } else {
          nx = THREE.MathUtils.clamp(nx, -48.2, 48.2);
          const maxZ = this.position.y >= 9.0 && Math.abs(nx) < 11.4 ? 51.4 : 43.4;
          nz = THREE.MathUtils.clamp(nz, -43.2, maxZ);

          let blocked = false;
          if (this.position.y < 8) {
            const crossW = (this.position.x > -20 && nx <= -19.2) || (this.position.x < -20 && nx >= -20.8);
            const crossE = (this.position.x < 20 && nx >= 19.2) || (this.position.x > 20 && nx <= 20.8);
            if ((crossW || crossE) && (nz < 8.5 || nz > 17.5) && nz > -10.5 && nz < 36.5) blocked = true;
          }
          if (!blocked) {
            this.position.x = nx;
            this.position.z = nz;
          }
        }

        const targetAng = Math.atan2(move.x, move.z);
        let diff = targetAng - this.avatar.root.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.avatar.root.rotation.y += diff * Math.min(1, dt * 12);
        moveSpeed = speed;
      }

      if (this.keys['Space'] && this.isGrounded) {
        this.velocityY = 7.0;
        this.isGrounded = false;
      }
    }

    const floorY = this._getFloorHeight(this.position.x, this.position.z, this.position.y);
    this.velocityY -= 20 * dt;
    this.position.y += this.velocityY * dt;
    if (this.position.y <= floorY) {
      this.position.y = floorY;
      this.velocityY = 0;
      this.isGrounded = true;
    }

    this.avatar.root.position.copy(this.position);
    this.avatar.animate(elapsed, moveSpeed);
    this._updateCamera(dt);
  }

  _updateCamera(dt) {
    if (this.firstPerson) {
      this.camera.position.set(this.position.x, this.position.y + 1.62, this.position.z);
      this.camera.lookAt(
        this.position.x + Math.sin(this.yaw) * Math.cos(this.pitch),
        this.position.y + 1.62 - Math.sin(this.pitch),
        this.position.z + Math.cos(this.yaw) * Math.cos(this.pitch)
      );
    } else {
      const horiz = Math.cos(this.pitch) * this.zoom;
      const cx = this.position.x - Math.sin(this.yaw) * horiz;
      const cy = this.position.y + 2.0 + Math.sin(this.pitch) * this.zoom;
      const cz = this.position.z - Math.cos(this.yaw) * horiz;
      this.camera.position.lerp(new THREE.Vector3(cx, cy, cz), Math.min(1, dt * 14));
      this.camera.lookAt(this.position.x, this.position.y + 1.5, this.position.z);
    }
  }
}
