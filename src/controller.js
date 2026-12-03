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
    this.position.set(x, y, z);
    this.velocityY = 0;
    this.isGrounded = true;
    this.yaw = yaw;
  }

  // Computes ground height based on 1F, 2F slabs, cantilevered balcony, and walkable grand stairs!
  _getFloorHeight(x, z, currentY) {
    // Check grand staircases on West (X: -16.2..-12.8) and East (X: 12.8..16.2), Z: -6..14
    const onStairX = (x >= -16.4 && x <= -12.6) || (x >= 12.6 && x <= 16.4);
    if (onStairX && z >= -6.5 && z <= 14.5) {
      const u = THREE.MathUtils.clamp((14 - z) / 20, 0, 1);
      return u * 10;
    }

    // If currently on 2F (Y >= 7.5), check if over solid 2F slab or balcony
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
        const nextX = THREE.MathUtils.clamp(this.position.x + move.x * speed * dt, -48.2, 48.2);
        const maxZ = this.position.y >= 8.5 && Math.abs(nextX) < 11.4 ? 51.4 : 43.4;
        const nextZ = THREE.MathUtils.clamp(this.position.z + move.z * speed * dt, -43.2, maxZ);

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

    // Camera positioning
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
