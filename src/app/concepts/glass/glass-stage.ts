import * as THREE from 'three';
import { Stage } from '../shared/stage';
import { glassGeometry } from './glass-shapes';
import { Letters } from './letters';
import { PAPER, Print } from './print';

const PX = 0.01; // world units per CSS pixel at z = 0
const DROPS = 6;
/** Extra bubbles that only exist while the glass is in pieces. */
const SHARDS = 9;
const PRESSES_TO_BREAK = 5;

/** Best first. The view through the glass is bent anyway, so it can be coarser than the page. */
const QUALITY = [
  { pixels: 1.5, refraction: 0.8 },
  { pixels: 1.25, refraction: 0.5 },
  { pixels: 1, refraction: 0.5 },
];

/** What the glass looks like at one [data-glass] anchor, read from its data attributes. */
interface Look {
  shape: number;
  bend: number;
  spread: number;
  spin: number;
}

/**
 * Glass floating over the page's real headlines.
 *
 * [data-refract] elements are printed into the scene at their exact DOM
 * position. [data-glass] boxes say where the glass sits as the page scrolls,
 * and which shape it takes there.
 */
export class GlassStage extends Stage {
  private readonly body = new THREE.Group();
  private readonly material = new THREE.MeshPhysicalMaterial({
    roughness: 0.03,
    transmission: 1,
    thickness: 1.1,
    ior: 1.32,
    dispersion: 7,
    iridescence: 0.6,
    iridescenceIOR: 1.4,
    envMapIntensity: 1.1,
  });
  private readonly glass = new THREE.Mesh(glassGeometry(), this.material);
  private readonly drops: {
    mesh: THREE.Mesh;
    phase: number;
    kick: number;
    speed: number;
    popped: number;
  }[] = [];
  private readonly prints: Print[] = [];
  /** The headline once scrolling has shaken it loose. */
  private readonly letters?: Letters;
  private headline?: Print;
  private readonly anchors = [...this.page.querySelectorAll<HTMLElement>('[data-glass]')];
  private readonly environment: THREE.WebGLRenderTarget;
  private readonly input = new AbortController();

  private readonly place = { x: 0, y: 0, size: 0 };
  private readonly spinSpeed = { x: 0, y: 0 };
  private readonly turn = { x: 0.45, y: -0.5 };
  private readonly squash = { value: 0, speed: 0 };
  private readonly before = { x: 0, y: 0, scroll: scrollY };
  private shake = 0;
  private entrance = 0;
  /** 1 is a whole glass, 0 is all bubbles. */
  private readonly whole = { value: 1, speed: 0, broken: 0 };
  private readonly presses = { count: 0, last: 0 };
  private readonly paper = new THREE.Color(PAPER);
  private readonly papers = [...this.page.querySelectorAll<HTMLElement>('[data-paper]')].map(
    (element) => ({ element, color: new THREE.Color(element.dataset['paper']!) }),
  );
  private stir = 0;
  private scrollSpeed = 0;

  private readonly quality = { level: 0, frames: 0, seconds: 0 };

  constructor(canvas: HTMLCanvasElement, page: HTMLElement) {
    super(canvas, page);
    this.setQuality(0);
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.scene.background = this.paper;
    this.environment = createStudioLight(this.renderer);
    this.scene.environment = this.environment.texture;

    this.glass.morphTargetInfluences = [0, 0, 0];
    this.body.add(this.glass);
    this.scene.add(this.body);

    const sphere = new THREE.SphereGeometry(1, 40, 28);
    for (let i = 0; i < DROPS + SHARDS; i++) {
      const mesh = new THREE.Mesh(sphere, this.material);
      this.drops.push({
        mesh,
        phase: (i / DROPS) * Math.PI * 2 + (i % 2) * 0.5,
        kick: 0,
        speed: 0,
        popped: 0,
      });
      this.scene.add(mesh);
    }

    page.querySelectorAll<HTMLElement>('[data-refract]').forEach((element) => {
      const print = new Print(
        element,
        this.renderer.capabilities.maxTextureSize,
        this.reducedMotion,
        this.paper,
      );
      this.prints.push(print);
      if (element.tagName === 'H1') this.headline = print;
      this.scene.add(print.mesh);
    });
    const heading = page.querySelector<HTMLElement>('h1[data-refract]');
    if (heading && !this.reducedMotion) {
      this.letters = new Letters(heading);
      this.scene.add(this.letters.group);
    }
    this.listen();
  }

  override dispose(): void {
    this.input.abort();
    this.page.style.cursor = '';
    this.prints.forEach((print) => print.dispose());
    this.letters?.dispose();
    this.environment.dispose();
    super.dispose();
  }

  /** Let the glass answer something that happened elsewhere on the page. */
  react(kind: 'nudge' | 'refuse' | 'burst'): void {
    if (this.reducedMotion) return;
    if (kind === 'nudge') {
      this.squash.speed += 0.5;
    } else if (kind === 'refuse') {
      this.shake = 1;
    } else {
      this.squash.speed += 3;
      this.spinSpeed.y += 9;
      this.drops.forEach((drop, i) => (drop.speed += 5 + (i % 3) * 2));
    }
  }

  protected layout(): void {
    this.camera.position.z =
      (this.height * PX) / 2 / Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    this.prints.forEach((print) => print.draw());
    this.letters?.draw();
  }

  protected update(time: number, delta: number): void {
    const motion = this.reducedMotion ? 0 : 1;
    const { pointer, turn, squash } = this;

    // How fast the pointer and the page are moving, smoothed.
    const step = Math.max(delta, 0.001);
    const travelled = Math.hypot(pointer.x - this.before.x, pointer.y - this.before.y) / step;
    this.stir += (Math.min(1, travelled / 900) * pointer.active - this.stir) * this.ease(5, delta);
    const scrolled = THREE.MathUtils.clamp((scrollY - this.before.scroll) / step, -4000, 4000);
    this.scrollSpeed += (scrolled - this.scrollSpeed) * this.ease(6, delta);
    Object.assign(this.before, { x: pointer.x, y: pointer.y, scroll: scrollY });

    for (const print of this.prints) {
      print.update({
        time,
        delta,
        height: this.height,
        pointer,
        force: this.stir * motion,
        drift: (70 + Math.abs(this.scrollSpeed) * 0.35) * delta * motion,
        place: (mesh, x, y) => mesh.position.set(...this.toWorld(x, y), 0),
      });
    }

    this.tintPaper(delta);
    const look = this.followAnchors();
    const soft = this.ease(motion ? 4 : 1000, delta);
    this.glass.morphTargetInfluences!.forEach((value, i, all) => {
      all[i] = value + ((look.shape === i + 1 ? 1 : 0) - value) * soft;
    });
    this.material.ior += (look.bend - this.material.ior) * soft;
    this.material.dispersion += (look.spread - this.material.dispersion) * soft;

    this.entrance += (1 - this.entrance) * (motion ? this.ease(2.2, delta) : 1);

    // A press squashes the glass, and it wobbles back.
    // Springs run in small fixed steps, so slow frames change nothing but smoothness.
    const steps = Math.max(1, Math.ceil(delta / 0.017));
    const dt = delta / steps;
    for (let i = 0; i < steps; i++) {
      squash.speed += (-squash.value * 130 - squash.speed * 6) * dt;
      squash.value += squash.speed * dt;
      this.mend(dt);
      for (const drop of this.drops) {
        const hold = this.whole.broken > 0 ? 5 : 26;
        drop.speed += (-drop.kick * hold - drop.speed * 3.2) * dt;
        drop.kick += drop.speed * dt;
        drop.popped = Math.max(0, drop.popped - dt);
      }
    }
    const pull = THREE.MathUtils.clamp(this.scrollSpeed / 9000, -0.22, 0.22) * motion;

    const scale = ((this.place.size * PX) / 3) * (0.35 + 0.65 * this.entrance);
    const z = 1.3 * scale + 0.3;
    // Shrink the offset so the glass still lands on its anchor from nearer the camera.
    const nearer = 1 - z / this.camera.position.z;
    const [x, y] = this.toWorld(this.place.x, this.place.y);
    const bob = Math.sin(time * 0.8) * 0.08;
    this.shake *= Math.exp(-4 * delta);
    const no = Math.sin(performance.now() * 0.035) * this.shake * 0.35;
    this.body.position.set(x * nearer + no, y * nearer + bob, z);
    const whole = Math.max(0.001, this.whole.value);
    this.body.visible = whole > 0.02;
    this.body.scale.set(
      scale * nearer * whole * (1 + squash.value - Math.abs(pull) * 0.5),
      scale * nearer * whole * (1 - squash.value + Math.abs(pull)),
      scale * nearer * whole,
    );

    turn.x += (this.spinSpeed.x + this.scrollSpeed * 0.0006 * motion) * delta;
    turn.y += (this.spinSpeed.y + look.spin * motion) * delta;
    const drag = Math.exp(-2.2 * delta);
    this.spinSpeed.x *= drag;
    this.spinSpeed.y *= drag;
    const lean = pointer.active * motion;
    this.glass.rotation.set(
      turn.x + (pointer.y / this.height - 0.5) * lean * 0.5 + Math.sin(time * 0.3) * 0.15,
      turn.y + (pointer.x / this.width - 0.5) * lean * 0.7,
      0.3 + (1 - this.entrance) * 2.5,
    );

    this.updateDrops(time, scale * nearer, motion);
    if (this.letters && this.headline) {
      this.letters.update({
        time,
        centre: this.body.position,
        scale: scale * nearer,
        toWorld: (px, py) => this.toWorld(px, py),
      });
      if (this.letters.loose) this.headline.mesh.visible = false;
    }
    this.tuneQuality(delta);
  }

  /** Ease the page toward the colour of the section in the middle of the screen. */
  private tintPaper(delta: number): void {
    const current = this.papers.find(({ element }) => {
      const box = element.getBoundingClientRect();
      return box.top < this.height / 2 && box.bottom > this.height / 2;
    });
    if (current) this.paper.lerp(current.color, this.ease(2.5, delta));
  }

  /** After breaking, stay in pieces for a moment, then spring back together. */
  private mend(dt: number): void {
    const { whole } = this;
    whole.broken = Math.max(0, whole.broken - dt);
    if (whole.broken > 0) {
      whole.value += (0 - whole.value) * this.ease(16, dt);
      whole.speed = 0;
    } else {
      whole.speed += ((1 - whole.value) * 70 - whole.speed * 7) * dt;
      whole.value += whole.speed * dt;
    }
  }

  private shatter(): void {
    this.whole.broken = 1.5;
    this.spinSpeed.y += 14;
    this.drops.forEach((drop, i) => {
      drop.popped = 0;
      // Start from inside the glass, whatever earlier presses had them doing.
      drop.kick = -1.7;
      drop.speed = 5 + ((i * 7) % 5) * 1.1;
    });
  }

  /** Pop the bubble under the pointer, if there is one. */
  private pop(x: number, y: number): boolean {
    const point = new THREE.Vector3();
    const hit = this.drops.find(({ mesh, popped }) => {
      if (popped > 0 || mesh.scale.x < 0.02) return false;
      point.copy(mesh.position).project(this.camera);
      const dx = ((point.x + 1) / 2) * this.width - x;
      const dy = ((1 - point.y) / 2) * this.height - y;
      // A little generous, since they are small and moving.
      return Math.hypot(dx, dy) < mesh.scale.x / PX + 12;
    });
    if (!hit) return false;
    hit.popped = 1.6;
    return true;
  }

  /** Droplets circle the glass, dodge the pointer and scatter on a press. */
  private updateDrops(time: number, scale: number, motion: number): void {
    const { body, pointer } = this;
    this.drops.forEach((drop, i) => {
      const angle = drop.phase + time * (0.22 + (i % 3) * 0.05);
      const reach = scale * (1.95 + 0.3 * Math.sin(time * 0.6 + i * 2) + drop.kick) * this.entrance;
      let x = body.position.x + Math.cos(angle) * reach;
      let y = body.position.y + Math.sin(angle) * reach * 0.92;
      const [px, py] = this.toWorld(pointer.x, pointer.y);
      const dx = x - px;
      const dy = y - py;
      const push = Math.exp(-(dx * dx + dy * dy) / 1.4) * pointer.active * motion * 0.7;
      const length = Math.hypot(dx, dy) + 0.001;
      x += (dx / length) * push;
      y += (dy / length) * push;
      drop.mesh.position.set(x, y, body.position.z + Math.sin(angle * 2 + i) * scale * 0.4);
      const pieces = THREE.MathUtils.clamp(1 - this.whole.value, 0, 1);
      // Popped bubbles vanish at once and swell back a moment later.
      const grown = 1 - Math.min(1, drop.popped / 0.5);
      const base = 0.07 + ((i * 5) % 7) * 0.022;
      const size = (i < DROPS ? base + pieces * 0.14 : pieces * (base + 0.1)) * grown;
      drop.mesh.visible = size > 0.005;
      drop.mesh.scale.setScalar(Math.max(0.0001, scale * size));
    });
  }

  /** Blend position between anchors by how close each is to mid-screen. The nearest sets the look. */
  private followAnchors(): Look {
    let total = 0;
    let best = 0;
    let nearest: HTMLElement | undefined;
    const goal = { x: 0, y: 0, size: 0 };
    for (const anchor of this.anchors) {
      const box = anchor.getBoundingClientRect();
      const y = box.top + box.height / 2;
      const distance = (y - this.height / 2) / this.height;
      const weight = Math.exp(-distance * distance * 5) + 1e-6;
      goal.x += (box.left + box.width / 2) * weight;
      goal.y += y * weight;
      goal.size += Math.min(box.width, box.height) * weight;
      total += weight;
      if (weight > best) {
        best = weight;
        nearest = anchor;
      }
    }
    this.place.x = goal.x / total;
    this.place.y = goal.y / total;
    this.place.size = goal.size / total;

    const data = nearest?.dataset ?? {};
    return {
      shape: Number(data['shape'] ?? 0),
      bend: Number(data['bend'] ?? 1.32),
      spread: Number(data['spread'] ?? 7),
      spin: Number(data['spin'] ?? 0.14),
    };
  }

  private toWorld(x: number, y: number): [number, number] {
    return [(x - this.width / 2) * PX, (this.height / 2 - y) * PX];
  }

  /** Grab the glass and throw it. Vertical swipes still scroll on touch. */
  private listen(): void {
    const { signal } = this.input;
    let held = false;
    let last = { x: 0, y: 0 };
    const free = (e: PointerEvent) =>
      !(e.target as Element).closest('a, button, input, textarea, label, summary, article, header');
    const over = (e: PointerEvent) =>
      free(e) &&
      Math.hypot(e.clientX - this.place.x, e.clientY - this.place.y) < this.place.size * 0.5;

    addEventListener(
      'pointerdown',
      (e) => {
        if (!free(e)) return;
        this.prints.forEach((print) => print.press(e.clientX, e.clientY));
        if (this.pop(e.clientX, e.clientY)) {
          if (e.pointerType === 'mouse') e.preventDefault();
          return;
        }
        if (!over(e)) return;
        held = true;
        last = { x: e.clientX, y: e.clientY };
        if (!this.reducedMotion) {
          this.squash.speed += 2.4;
          this.drops.forEach((drop, i) => (drop.speed += 4 + (i % 3) * 1.5));
          const { presses } = this;
          presses.count = e.timeStamp - presses.last < 800 ? presses.count + 1 : 1;
          presses.last = e.timeStamp;
          if (presses.count >= PRESSES_TO_BREAK && this.whole.broken === 0) {
            presses.count = 0;
            this.shatter();
          }
        }
        if (e.pointerType === 'mouse') e.preventDefault();
      },
      { signal },
    );
    addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType === 'mouse') {
          this.page.style.cursor = held ? 'grabbing' : over(e) ? 'grab' : '';
        }
        if (!held) return;
        this.spinSpeed.y += (e.clientX - last.x) * 0.05;
        this.spinSpeed.x += (e.clientY - last.y) * 0.05;
        last = { x: e.clientX, y: e.clientY };
      },
      { signal },
    );
    const release = () => (held = false);
    addEventListener('pointerup', release, { signal });
    addEventListener('pointercancel', release, { signal });
  }

  /** Step down in sharpness until this GPU keeps up. */
  private tuneQuality(delta: number): void {
    const q = this.quality;
    if (delta === 0 || this.entrance < 0.99 || q.level === QUALITY.length - 1) return;
    q.frames++;
    q.seconds += delta;
    if (q.frames < 40) return;
    const average = q.seconds / q.frames;
    q.frames = q.seconds = 0;
    if (average > 1 / 48) this.setQuality(q.level + 1);
  }

  private setQuality(level: number): void {
    this.quality.level = level;
    const { pixels, refraction } = QUALITY[level];
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, pixels));
    this.renderer.transmissionResolutionScale = refraction;
  }
}

/** Softboxes around a pale room. The coloured ones give the glass its edges. */
function createStudioLight(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const room = new THREE.Scene();
  room.background = new THREE.Color('#aebccd');
  const box = new THREE.BoxGeometry();
  const materials: THREE.Material[] = [];
  const lamp = (color: string, power: number, at: number[], size: number[]) => {
    const material = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(power),
    });
    const mesh = new THREE.Mesh(box, material);
    mesh.position.fromArray(at);
    mesh.scale.fromArray(size);
    mesh.lookAt(0, 0, 0);
    materials.push(material);
    room.add(mesh);
  };
  lamp('#ffffff', 7, [0, 9, 3], [9, 3, 0.1]);
  lamp('#ffffff', 5, [-9, 2, 5], [1.5, 9, 0.1]);
  lamp('#ff3d7f', 4, [8, -4, 4], [3, 6, 0.1]);
  lamp('#2457ff', 5, [-7, -6, 2], [7, 3, 0.1]);
  lamp('#ffb02e', 4, [7, 6, -3], [4, 3, 0.1]);
  lamp('#0c1530', 1, [0, -9, 0], [14, 14, 0.1]);

  const generator = new THREE.PMREMGenerator(renderer);
  const target = generator.fromScene(room, 0.02);
  generator.dispose();
  box.dispose();
  materials.forEach((m) => m.dispose());
  return target;
}
