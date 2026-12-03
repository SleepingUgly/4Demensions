import * as THREE from 'three';

export class PlayerController {
  constructor(camera, domElement, playerAvatar) {
    this.camera = camera;
    this.domElement = domElement;
    this.avatar = playerAvatar;

    // Spawn inside the grand Google X atrium with clear view of the holographic orrery
    this.position = new THREE.Vector3(0, 0, 34);
    this.velocityY = 0;
    this.isGrounded = true;
    this.yaw = Math.PI; // Facing North into the Grand Atrium
    this.pitch = 0.22;
    this.zoom = 7.5;
    this.firstPerson = false;

    this.keys = {};
    this.isDragging = false;
    this.lastMouseX = 0;
    this.lastMouseY = 0;
    this.elevatorRide = null;

    this._bindEvents();
  }

  _bindEvents() {
    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
    });
    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    this.domElement.addEventListener('mousedown', (e) => {
      if (e.button === 0 || e.button === 2) {
        this.isDragging = true;
        this.lastMouseX = e.clientX;
        this.lastMouseY = e.clientY;
      }
    });
    window.addEventListener('mouseup', () => {
      this.isDragging = false;
    });
    window.addEventListener('mousemove', (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastMouseX;
      const dy = e.clientY - this.lastMouseY;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
      this.yaw -= dx * 0.0055;
      this.pitch = THREE.MathUtils.clamp(this.pitch + dy * 0.0045, -0.35, 1.05);
    });
    this.domElement.addEventListener(
      'wheel',
      (e) => {
        this.zoom = THREE.MathUtils.clamp(this.zoom + e.deltaY * 0.005, 3.2, 16);
      },
      { passive: true }
    );
    this.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  toggleViewMode() {
    this.firstPerson = !this.firstPerson;
    this.avatar.root.visible = !this.firstPerson;
    return this.firstPerson;
  }

  teleportTo(x, y, z, yaw = Math.PI) {
    this.elevatorRide = null;
    this.position.set(x, y, z);
    this.velocityY = 0;
    this.isGrounded = true;
    this.yaw = yaw;
  }

  startElevatorRide(targetFloor, onArrive) {
    const startY = this.position.y >= 5 ? 10 : 0;
    const endY = targetFloor === 2 ? 10 : 0;
    this.position.set(0, startY, 6);
    this.yaw = 0; // Face South so you enjoy the full panoramic view of the Atrium & Orrery!
    this.velocityY = 0;
    this.elevatorRide = {
      startY,
      endY,
      elapsed: 0,
      duration: 1.85,
      onArrive,
    };
  }

  // Computes ground height based on 1F, 2F slabs, cantilevered balcony, or the 4D Hyper-World plaza
  _getFloorHeight(x, z, currentY) {
    if (currentY < -50) {
      return -120;
    }
    if (currentY >= 7.5) {
      const inAtriumHole = Math.abs(x) < 11.7 && z > 10.3 && z < 33.7;
      if (!inAtriumHole) {
        return 10;
      }
    }
    return 0;
  }

  update(dt, elapsed, paused = false) {
    let moveSpeed = 0;

    // Smooth animated elevator ride!
    if (this.elevatorRide) {
      this.elevatorRide.elapsed += dt;
      const u = Math.min(1, this.elevatorRide.elapsed / this.elevatorRide.duration);
      // Smoothstep easing
      const ease = u * u * (3 - 2 * u);
      this.position.set(0, this.elevatorRide.startY + (this.elevatorRide.endY - this.elevatorRide.startY) * ease, 6);
      this.avatar.root.position.copy(this.position);
      this.avatar.animate(elapsed, 0);

      if (u >= 1) {
        const doneCb = this.elevatorRide.onArrive;
        this.position.set(0, this.elevatorRide.endY, 9.2);
        this.elevatorRide = null;
        if (doneCb) doneCb();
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
        let nextX = this.position.x + move.x * speed * dt;
        let nextZ = this.position.z + move.z * speed * dt;

        if (in4D) {
          // Circular 27m radius crystalline plaza in 4D World
          const r = Math.hypot(nextX, nextZ);
          if (r > 26.5) {
            nextX = (nextX / r) * 26.5;
            nextZ = (nextZ / r) * 26.5;
          }
          this.position.x = nextX;
          this.position.z = nextZ;
        } else {
          nextX = THREE.MathUtils.clamp(nextX, -48.2, 48.2);
          const maxZ = this.position.y >= 8.5 && Math.abs(nextX) < 11.4 ? 51.4 : 43.4;
          nextZ = THREE.MathUtils.clamp(nextZ, -43.2, maxZ);

          // Soft collision for 1F simulation room walls (allowing wide doorways at Z: 8..18)
          let blocked = false;
          if (this.position.y < 8) {
            const crossingWestWall = (this.position.x > -20 && nextX <= -19.2) || (this.position.x < -20 && nextX >= -20.8);
            const crossingEastWall = (this.position.x < 20 && nextX >= 19.2) || (this.position.x > 20 && nextX <= 20.8);
            if ((crossingWestWall || crossingEastWall) && (nextZ < 8.5 || nextZ > 17.5) && nextZ > -10.5 && nextZ < 36.5) {
              blocked = true;
            }
          }

          if (!blocked) {
            this.position.x = nextX;
            this.position.z = nextZ;
          }
        }

        // Smoothly face movement direction
        const targetAngle = Math.atan2(move.x, move.z);
        let diff = targetAngle - this.avatar.root.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.avatar.root.rotation.y += diff * Math.min(1, dt * 12);
        moveSpeed = speed;
      }

      if (this.keys['Space'] && this.isGrounded) {
        this.velocityY = 7.2;
        this.isGrounded = false;
      }
    }

    // Gravity & Floor resolution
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
      this.camera.position.set(this.position.x, this.position.y + 1.68, this.position.z);
      const lookX = this.position.x + Math.sin(this.yaw) * Math.cos(this.pitch);
      const lookY = this.position.y + 1.68 - Math.sin(this.pitch);
      const lookZ = this.position.z + Math.cos(this.yaw) * Math.cos(this.pitch);
      this.camera.lookAt(lookX, lookY, lookZ);
    } else {
      const camDist = this.zoom;
      const horiz = Math.cos(this.pitch) * camDist;
      const camX = this.position.x - Math.sin(this.yaw) * horiz;
      const camY = this.position.y + 2.2 + Math.sin(this.pitch) * camDist;
      const camZ = this.position.z - Math.cos(this.yaw) * horiz;
      this.camera.position.lerp(new THREE.Vector3(camX, camY, camZ), Math.min(1, dt * 14));
      this.camera.lookAt(this.position.x, this.position.y + 1.55, this.position.z);
    }
  }
}
