import { Injectable, NgZone, ElementRef, OnDestroy } from '@angular/core';
import * as THREE from 'three';
import gsap from 'gsap';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { AfterimagePass } from 'three/examples/jsm/postprocessing/AfterimagePass.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// ─────────────────────────────────────────────
// Section color themes: each section has its own lighting mood
// ─────────────────────────────────────────────
const SECTION_THEMES: Record<string, { key: number; rim: number }> = {
  hero:     { key: 0x22d3ee, rim: 0x9333ea }, // Cyan / Purple
  about:    { key: 0x22d3ee, rim: 0x22d3ee }, // Full cyan
  projects: { key: 0xa855f7, rim: 0x3b82f6 }, // Purple / Blue
  contact:  { key: 0x34d399, rim: 0x06b6d4 }, // Emerald / Teal
};

@Injectable({
  providedIn: 'root'
})
export class ThreeService implements OnDestroy {
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private composer!: EffectComposer;
  private bloomPass!: UnrealBloomPass;
  private afterimagePass!: AfterimagePass;
  private frameId: number | null = null;

  private clock = new THREE.Clock();
  private particles!: THREE.Points;
  private particlePositions!: Float32Array;

  // Main 3D object
  private mainObject!: THREE.Group;
  private gltfMaterials: THREE.MeshStandardMaterial[] = [];

  // Orbit ring
  private orbitGroup!: THREE.Group;
  private orbitRadius = 3;
  private orbitSpheres: THREE.Mesh[] = [];

  // Scene lights (stored for color theming)
  private keyLight!: THREE.DirectionalLight;
  private rimLight!: THREE.DirectionalLight;

  // Raycaster
  private raycaster = new THREE.Raycaster();
  private mouse = new THREE.Vector2();
  private mouseTarget = new THREE.Vector3();

  // Drag physics
  private isDragging = false;
  private isGrabbed = false;
  private previousMousePosition = { x: 0, y: 0 };
  private rotationVelocity = { x: 0, y: 0 };
  private dampingFactor = 0.95;

  public settings = {
    bloomStrength: 1.2,
    bloomRadius: 0.5,
    bloomThreshold: 0.2,
    autoRotationSpeed: 0.15,
    afterimageActive: false,
  };

  constructor(private ngZone: NgZone) {}

  // ─────────────────────────────────────────────
  // INIT
  // ─────────────────────────────────────────────
  public init(canvas: ElementRef<HTMLCanvasElement>): void {
    const width = window.innerWidth;
    const height = window.innerHeight;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    this.camera.position.z = 5;

    this.renderer = new THREE.WebGLRenderer({ canvas: canvas.nativeElement, alpha: true, antialias: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;

    // ── Post-processing stack ──
    const renderScene = new RenderPass(this.scene, this.camera);
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      this.settings.bloomStrength,
      this.settings.bloomRadius,
      this.settings.bloomThreshold
    );
    // AfterimagePass = ghosting / motion trail. damp=0 means no trail, 0.96=heavy trail
    this.afterimagePass = new AfterimagePass(0.88);
    this.afterimagePass.enabled = false; // toggled via HUD

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(renderScene);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(this.afterimagePass);

    this.createLights();
    this.loadGLTFModel();
    this.createOrbitRing();
    this.createParticles();
    this.animate();
  }

  // ─────────────────────────────────────────────
  // LIGHTS
  // ─────────────────────────────────────────────
  private createLights(): void {
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.5));

    this.keyLight = new THREE.DirectionalLight(0x22d3ee, 3);
    this.keyLight.position.set(5, 5, 5);
    this.keyLight.castShadow = true;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0x9333ea, 2);
    this.rimLight.position.set(-5, -5, 3);
    this.scene.add(this.rimLight);

    const fill = new THREE.PointLight(0x22d3ee, 15, 25);
    fill.position.set(0, 3, 2);
    this.scene.add(fill);
  }

  // ─────────────────────────────────────────────
  // GLTF MODEL
  // ─────────────────────────────────────────────
  private loadGLTFModel(): void {
    const loader = new GLTFLoader();
    loader.load(
      'https://threejs.org/examples/models/gltf/DamagedHelmet/glTF/DamagedHelmet.gltf',
      (gltf) => {
        this.mainObject = gltf.scene;
        this.mainObject.scale.setScalar(0);
        this.mainObject.position.y = -4;

        this.mainObject.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            mats.forEach((m) => {
              if (m instanceof THREE.MeshStandardMaterial) this.gltfMaterials.push(m);
            });
          }
        });

        this.scene.add(this.mainObject);

        // Entrance animation
        gsap.to(this.mainObject.position, { y: 0, duration: 2, ease: 'power4.out', delay: 0.3 });
        gsap.to(this.mainObject.scale, { x: 1.8, y: 1.8, z: 1.8, duration: 1.5, ease: 'elastic.out(1,0.5)', delay: 0.3 });
      },
      undefined,
      () => this.createFallbackObject()
    );
  }

  private createFallbackObject(): void {
    this.mainObject = new THREE.Group();
    const coreMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.2, 15),
      new THREE.MeshPhysicalMaterial({ color: 0x22d3ee, transmission: 1, thickness: 0.5, ior: 1.5, transparent: true, opacity: 0.8 })
    );
    const shellMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2, 1),
      new THREE.MeshPhysicalMaterial({ color: 0xffffff, wireframe: true, emissive: 0x22d3ee, emissiveIntensity: 0.5 })
    );
    this.mainObject.add(coreMesh, shellMesh);
    this.scene.add(this.mainObject);
  }

  // ─────────────────────────────────────────────
  // NEW FEATURE 1: ORBIT RING
  // Glowing spheres orbiting the main model at different angles + speeds
  // ─────────────────────────────────────────────
  private createOrbitRing(): void {
    this.orbitGroup = new THREE.Group();

    // Ring 1: 8 cyan dots on the equator
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const mat = new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        emissive: 0x22d3ee,
        emissiveIntensity: 2,
      });
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), mat);
      orb.position.set(Math.cos(angle) * this.orbitRadius, 0, Math.sin(angle) * this.orbitRadius);
      this.orbitGroup.add(orb);
      this.orbitSpheres.push(orb);
    }

    // Ring 2: 6 smaller purple dots tilted 45°
    const ring2 = new THREE.Group();
    ring2.rotation.z = Math.PI / 4;
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const mat = new THREE.MeshStandardMaterial({
        color: 0xa855f7,
        emissive: 0xa855f7,
        emissiveIntensity: 2,
      });
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), mat);
      orb.position.set(Math.cos(angle) * (this.orbitRadius * 0.75), 0, Math.sin(angle) * (this.orbitRadius * 0.75));
      ring2.add(orb);
      this.orbitSpheres.push(orb);
    }
    this.orbitGroup.add(ring2);

    // Invisible torus to visualize the orbit path
    const torusMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.06, wireframe: true });
    this.orbitGroup.add(new THREE.Mesh(new THREE.TorusGeometry(this.orbitRadius, 0.01, 4, 80), torusMat));

    this.scene.add(this.orbitGroup);
  }

  // ─────────────────────────────────────────────
  // NEW FEATURE 2: CLICK SPARK — 3D particle burst
  // Called from the pointer-down handler
  // ─────────────────────────────────────────────
  public spawnClickSparks(screenX: number, screenY: number): void {
    // Unproject screen coords →  3D world position at depth=5
    const ndcX = (screenX / window.innerWidth) * 2 - 1;
    const ndcY = -(screenY / window.innerHeight) * 2 + 1;
    const dir = new THREE.Vector3(ndcX, ndcY, 0.5).unproject(this.camera).sub(this.camera.position).normalize();
    const sparkPos = this.camera.position.clone().add(dir.multiplyScalar(4));

    const count = 40;
    const positions = new Float32Array(count * 3);
    const velocities: Array<{ x: number; y: number; z: number }> = [];

    for (let i = 0; i < count; i++) {
      positions[i * 3]     = sparkPos.x;
      positions[i * 3 + 1] = sparkPos.y;
      positions[i * 3 + 2] = sparkPos.z;
      velocities.push({
        x: (Math.random() - 0.5) * 0.18,
        y: (Math.random() - 0.5) * 0.18 + 0.05, // slight upward bias
        z: (Math.random() - 0.5) * 0.18,
      });
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.06,
      color: 0x22d3ee,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sparks = new THREE.Points(geo, mat);
    this.scene.add(sparks);

    let frame = 0;
    const tick = () => {
      frame++;
      const pos = sparks.geometry.attributes['position'].array as Float32Array;
      for (let i = 0; i < count; i++) {
        pos[i * 3]     += velocities[i].x;
        pos[i * 3 + 1] += velocities[i].y;
        pos[i * 3 + 2] += velocities[i].z;
        velocities[i].y -= 0.006; // gravity
      }
      sparks.geometry.attributes['position'].needsUpdate = true;
      (sparks.material as THREE.PointsMaterial).opacity *= 0.93;

      if (frame < 55) {
        requestAnimationFrame(tick);
      } else {
        this.scene.remove(sparks);
        geo.dispose();
        mat.dispose();
      }
    };
    tick(); // start self-contained animation
  }

  // ─────────────────────────────────────────────
  // NEW FEATURE 3: SECTION COLOR THEMES
  // Smoothly re-color lights based on active section
  // ─────────────────────────────────────────────
  public applySectionTheme(section: 'hero' | 'about' | 'projects' | 'contact'): void {
    const theme = SECTION_THEMES[section];
    if (!theme || !this.keyLight || !this.rimLight) return;

    const keyColor = new THREE.Color(theme.key);
    const rimColor = new THREE.Color(theme.rim);

    gsap.to(this.keyLight.color, { r: keyColor.r, g: keyColor.g, b: keyColor.b, duration: 1.2, ease: 'power2.out' });
    gsap.to(this.rimLight.color, { r: rimColor.r, g: rimColor.g, b: rimColor.b, duration: 1.2, ease: 'power2.out' });
  }

  // ─────────────────────────────────────────────
  // SCROLL: About zoom + color
  // ─────────────────────────────────────────────
  public playAboutAnimation(): void {
    if (!this.mainObject) return;
    gsap.to(this.mainObject.scale, { x: 2.4, y: 2.4, z: 2.4, duration: 1.5, ease: 'power3.out' });
    gsap.to(this.mainObject.rotation, { x: 0.3, duration: 1.5, ease: 'power3.out' });
    this.gltfMaterials.forEach((mat) => {
      gsap.to(mat.emissive, { r: 0.133, g: 0.827, b: 0.933, duration: 1.2, ease: 'power2.out' });
      gsap.to(mat, { emissiveIntensity: 0.8, duration: 1.2 });
    });
    gsap.to(this.bloomPass, { strength: 2.5, duration: 1 });
  }

  public revertAboutAnimation(): void {
    if (!this.mainObject) return;
    gsap.to(this.mainObject.scale, { x: 1.8, y: 1.8, z: 1.8, duration: 1.5, ease: 'power3.out' });
    this.gltfMaterials.forEach((mat) => {
      gsap.to(mat.emissive, { r: 0, g: 0, b: 0, duration: 1 });
      gsap.to(mat, { emissiveIntensity: 0, duration: 1 });
    });
    gsap.to(this.bloomPass, { strength: this.settings.bloomStrength, duration: 1 });
  }

  // ─────────────────────────────────────────────
  // ANIMATION LOOP
  // ─────────────────────────────────────────────
  private animate(): void {
    this.ngZone.runOutsideAngular(() => {
      const render = () => {
        const t = this.clock.getElapsedTime();

        // Model rotation + float
        if (this.mainObject) {
          if (!this.isDragging && !this.isGrabbed) {
            this.mainObject.rotation.y += this.rotationVelocity.y;
            this.mainObject.rotation.x += this.rotationVelocity.x;
            this.rotationVelocity.x *= this.dampingFactor;
            this.rotationVelocity.y *= this.dampingFactor;
            this.mainObject.rotation.y += this.settings.autoRotationSpeed * 0.008;
          }
          if (!this.isGrabbed) {
            this.mainObject.position.y += Math.sin(t * 0.5) * 0.0005;
          }
        }

        // Orbit ring rotates at different speeds for inner vs outer ring
        if (this.orbitGroup) {
          this.orbitGroup.rotation.y = t * 0.3;
          // Access the inner ring (second child) for independent speed
          if (this.orbitGroup.children[9]) {
            (this.orbitGroup.children[9] as THREE.Group).rotation.y = -t * 0.5;
          }
        }

        // Particles
        if (this.particles) {
          this.particles.rotation.y = t * 0.004;
          this.updateParticleInteraction();
        }

        this.composer.render();
        this.frameId = requestAnimationFrame(render);
      };
      render();
    });
  }

  private updateParticleInteraction(): void {
    const positions = this.particles.geometry.attributes['position'].array as Float32Array;
    this.mouseTarget.set(this.mouse.x * 5, this.mouse.y * 5, 0);

    for (let i = 0; i < positions.length; i += 3) {
      const dx = this.mouseTarget.x - positions[i];
      const dy = this.mouseTarget.y - positions[i + 1];
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 3) {
        positions[i] += dx * 0.008;
        positions[i + 1] += dy * 0.008;
      }
      positions[i] += Math.sin(this.clock.elapsedTime + i) * 0.001;
      positions[i + 1] += Math.cos(this.clock.elapsedTime + i) * 0.001;
    }
    this.particles.geometry.attributes['position'].needsUpdate = true;
  }

  private createParticles(): void {
    const count = 8000;
    this.particlePositions = new Float32Array(count * 3);
    const geo = new THREE.BufferGeometry();
    for (let i = 0; i < count * 3; i++) this.particlePositions[i] = (Math.random() - 0.5) * 25;
    geo.setAttribute('position', new THREE.BufferAttribute(this.particlePositions, 3));
    this.particles = new THREE.Points(geo, new THREE.PointsMaterial({
      size: 0.02, color: 0x22d3ee, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending
    }));
    this.scene.add(this.particles);
  }

  // ─────────────────────────────────────────────
  // POINTER HANDLERS
  // ─────────────────────────────────────────────
  public onResize(): void {
    const w = window.innerWidth, h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
  }

  public handlePointerDown(x: number, y: number): void {
    this.mouse.x = (x / window.innerWidth) * 2 - 1;
    this.mouse.y = -(y / window.innerHeight) * 2 + 1;
    this.previousMousePosition = { x, y };

    if (this.mainObject) {
      this.raycaster.setFromCamera(this.mouse, this.camera);
      const objects: THREE.Object3D[] = [];
      this.mainObject.traverse((o) => { if ((o as THREE.Mesh).isMesh) objects.push(o); });
      const hits = this.raycaster.intersectObjects(objects);

      if (hits.length > 0) {
        this.isGrabbed = true;
      } else {
        this.isDragging = true;
      }

      // Scale pulse
      const s = this.mainObject.scale.x;
      gsap.to(this.mainObject.scale, { x: s * 1.08, y: s * 1.08, z: s * 1.08, duration: 0.1, yoyo: true, repeat: 1 });
      gsap.to(this.bloomPass, { strength: 3, duration: 0.15, yoyo: true, repeat: 1 });
    } else {
      this.isDragging = true;
    }

    // Click spark burst
    this.spawnClickSparks(x, y);
  }

  public handlePointerMove(x: number, y: number): void {
    this.mouse.x = (x / window.innerWidth) * 2 - 1;
    this.mouse.y = -(y / window.innerHeight) * 2 + 1;

    if (this.isGrabbed && this.mainObject) {
      // Follow mouse X Y Translation 
      const vec = new THREE.Vector3(this.mouse.x, this.mouse.y, 0.5);
      vec.unproject(this.camera);
      vec.sub(this.camera.position).normalize();
      
      const distance = (this.mainObject.position.z - this.camera.position.z) / vec.z;
      const pos = this.camera.position.clone().add(vec.multiplyScalar(distance));
      
      gsap.to(this.mainObject.position, {
        x: pos.x,
        y: pos.y,
        duration: 0.6,
        ease: 'power3.out'
      });

      // Subtle rotation for physical feel
      const deltaX = x - this.previousMousePosition.x;
      const deltaY = y - this.previousMousePosition.y;
      this.rotationVelocity.y = deltaX * 0.002;
      this.rotationVelocity.x = deltaY * 0.002;
      this.mainObject.rotation.y += this.rotationVelocity.y;
      this.mainObject.rotation.x += this.rotationVelocity.x;
      this.previousMousePosition = { x, y };

    } else if (this.isDragging && this.mainObject) {
      const deltaX = x - this.previousMousePosition.x;
      const deltaY = y - this.previousMousePosition.y;
      this.rotationVelocity.y = deltaX * 0.005;
      this.rotationVelocity.x = deltaY * 0.005;
      this.mainObject.rotation.y += this.rotationVelocity.y;
      this.mainObject.rotation.x += this.rotationVelocity.x;
      this.previousMousePosition = { x, y };
    }

    // Raycasting for cursor hint
    if (this.mainObject) {
      this.raycaster.setFromCamera(this.mouse, this.camera);
      const objects: THREE.Object3D[] = [];
      this.mainObject.traverse((o) => { if ((o as THREE.Mesh).isMesh) objects.push(o); });
      const hits = this.raycaster.intersectObjects(objects);
      document.body[hits.length ? 'setAttribute' : 'removeAttribute']('data-cursor', 'DRAG');
    }
  }

  public handlePointerUp(): void {
    if (this.isGrabbed && this.mainObject) {
      // Snap back to original location with an elastic effect
      gsap.to(this.mainObject.position, { 
        x: 0, 
        y: 0, 
        duration: 1.2, 
        ease: 'elastic.out(1, 0.4)' 
      });
    }
    this.isDragging = false;
    this.isGrabbed = false;
  }

  public updateOnScroll(scrollProgress: number): void {
    if (this.mainObject) {
      gsap.to(this.camera.position, { z: 5 - scrollProgress * 3, duration: 1, ease: 'power2.out' });
    }
  }

  public updateSettings(key: string, value: any): void {
    (this.settings as any)[key] = value;
    if (key === 'bloomStrength' && this.bloomPass) this.bloomPass.strength = value;
    if (key === 'afterimageActive' && this.afterimagePass) this.afterimagePass.enabled = !!value;
  }

  ngOnDestroy(): void {
    if (this.frameId) cancelAnimationFrame(this.frameId);
    this.renderer.dispose();
  }
}
