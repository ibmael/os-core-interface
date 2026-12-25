import * as THREE from 'three';

/**
 * Shared plumbing for a full-viewport scene behind the page: render loop,
 * resize, smoothed pointer and clean disposal.
 *
 * The canvas never captures input, so the page always scrolls normally.
 */
export abstract class Stage {
  protected readonly renderer: THREE.WebGLRenderer;
  protected readonly scene = new THREE.Scene();
  protected readonly camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
  protected readonly reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** Pointer in CSS pixels, smoothed. `active` fades to 0 when it leaves. */
  protected readonly pointer = { x: 0, y: 0, active: 0 };
  protected width = 1;
  protected height = 1;

  private readonly pointerTarget = { x: 0, y: 0, active: 0 };
  private readonly events = new AbortController();
  private elapsed = 0;
  private last = 0;

  constructor(
    protected readonly canvas: HTMLCanvasElement,
    protected readonly page: HTMLElement,
    maxPixelRatio = 1.75,
  ) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, maxPixelRatio));
  }

  start(): void {
    const { signal } = this.events;
    addEventListener('resize', () => this.resize(), { signal });
    addEventListener(
      'pointermove',
      (e) => {
        if (this.pointer.active < 0.01) {
          this.pointer.x = e.clientX;
          this.pointer.y = e.clientY;
        }
        Object.assign(this.pointerTarget, { x: e.clientX, y: e.clientY, active: 1 });
      },
      { signal, passive: true },
    );
    const leave = () => (this.pointerTarget.active = 0);
    document.documentElement.addEventListener('pointerleave', leave, { signal });
    addEventListener(
      'pointerup',
      (e) => {
        if (e.pointerType !== 'mouse') leave();
      },
      { signal },
    );
    addEventListener('pointercancel', leave, { signal });

    this.resize();
    this.renderer.setAnimationLoop((now) => this.tick(now));
  }

  dispose(): void {
    this.events.abort();
    this.renderer.setAnimationLoop(null);
    this.scene.traverse((node) => {
      const mesh = node as THREE.Mesh;
      mesh.geometry?.dispose();
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      materials.forEach((m) => m?.dispose());
      if (node instanceof THREE.InstancedMesh) node.dispose();
    });
    this.renderer.dispose();
    // Browsers allow only a few contexts, and changing language makes a new page.
    this.renderer.forceContextLoss();
  }

  protected abstract layout(): void;
  protected abstract update(time: number, delta: number): void;

  /** Frame-rate independent smoothing factor. */
  protected ease(rate: number, delta: number): number {
    return 1 - Math.exp(-rate * delta);
  }

  private resize(): void {
    // clientWidth leaves out the scrollbar, so scene pixels line up with DOM pixels.
    this.width = this.canvas.clientWidth || innerWidth;
    this.height = this.canvas.clientHeight || innerHeight;
    this.renderer.setSize(this.width, this.height, false);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this.layout();
  }

  private tick(now: number): void {
    const delta = Math.min((now - (this.last || now)) / 1000, 0.25);
    this.last = now;
    if (!this.reducedMotion) this.elapsed += delta;

    const k = this.ease(10, delta);
    this.pointer.x += (this.pointerTarget.x - this.pointer.x) * k;
    this.pointer.y += (this.pointerTarget.y - this.pointer.y) * k;
    this.pointer.active += (this.pointerTarget.active - this.pointer.active) * k;

    this.update(this.elapsed, delta);
    this.renderer.render(this.scene, this.camera);
  }
}
