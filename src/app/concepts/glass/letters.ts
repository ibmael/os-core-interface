import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { INK } from './print';

/** Arabic letters that never join the one after them. */
const BREAKS = 'اأإآدذرزوؤ';
const JOINED = new RegExp(`[^${BREAKS}]*[${BREAKS}]|[^${BREAKS}]+`, 'g');

/** The parts a word can come apart into without cutting through a stroke. */
export function splitWord(word: string): string[] {
  return /[\u0600-\u06ff]/.test(word) ? (word.match(JOINED) ?? []) : [...word];
}

interface Piece {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  /** Middle of the piece in CSS pixels from the heading's top left. */
  x: number;
  y: number;
  width: number;
  height: number;
  /** Steady per-piece variety, 0 to 1. */
  chance: number;
  /** Its own place on the ring around the glass, in radians. */
  seat: number;
  /** Driven by GSAP: 0 at home, 1 in orbit. Then 0 in orbit, 1 inside the glass. */
  out: number;
  gone: number;
}

/**
 * The page's headline as loose letters. Scrolling lifts them off the page,
 * swings them around the glass and drops them into it. Scrolling back
 * undoes all of it.
 */
export class Letters {
  readonly group = new THREE.Group();
  private pieces: Piece[] = [];
  private timeline?: gsap.core.Timeline;
  private drawn = '';
  private readonly words: HTMLElement | null;

  constructor(private readonly heading: HTMLElement) {
    gsap.registerPlugin(ScrollTrigger);
    this.words = heading.closest('section')!.querySelector('.hero-words');
  }

  /** False while every letter is home, when the ordinary print shows instead. */
  get loose(): boolean {
    return this.pieces.some((piece) => piece.out > 0.0005);
  }

  dispose(): void {
    this.timeline?.scrollTrigger?.kill();
    this.timeline?.kill();
    if (this.words) this.words.style.opacity = '';
    for (const { mesh } of this.pieces) {
      mesh.geometry.dispose();
      mesh.material.map?.dispose();
      mesh.material.dispose();
    }
    this.pieces = [];
    this.group.clear();
  }

  /** Cut the heading up again, after its size or font has changed. */
  draw(): void {
    const box = this.heading.getBoundingClientRect();
    // Phones resize whenever the address bar hides. That must not restart the flight.
    const key = [box.width, box.height, getComputedStyle(this.heading).fontSize].join();
    if (key === this.drawn) return;
    this.dispose();
    this.drawn = key;
    this.heading.querySelectorAll<HTMLElement>('[data-line]').forEach((line) => {
      this.cut(line, box);
    });
    this.group.add(...this.pieces.map((piece) => piece.mesh));
    this.animate(box);
  }

  update(frame: {
    time: number;
    centre: THREE.Vector3;
    /** Size of the glass in world units. */
    scale: number;
    toWorld: (x: number, y: number) => [number, number];
  }): void {
    this.group.visible = this.loose;
    if (!this.group.visible) return;
    const { time, centre, scale } = frame;
    const box = this.heading.getBoundingClientRect();
    for (const { mesh, x, y, width, height, chance, seat, out, gone } of this.pieces) {
      const [homeX, homeY] = frame.toWorld(box.left + x, box.top + y);
      const angle = seat + out * 1.2 + gone * 2.5 + time * 0.35;
      const reach = scale * (1.75 + chance * 0.75) * (1 - gone);
      const orbitX = centre.x + Math.cos(angle) * reach;
      const orbitY = centre.y + (Math.sin(angle) * 0.62 + (chance - 0.5) * 0.5) * reach;
      const orbitZ = centre.z + Math.sin(angle + chance * 2) * reach * 0.75;
      mesh.position.set(
        homeX + (orbitX - homeX) * out,
        homeY + (orbitY - homeY) * out,
        // Never behind the page itself.
        Math.max(0.02, orbitZ * out),
      );
      // Far letters first, so soft edges blend into whatever is behind them.
      mesh.renderOrder = 1 + mesh.position.z;
      const tumble = time * (0.4 + chance * 0.5) * out;
      mesh.rotation.set(
        Math.sin(tumble + chance * 9) * 0.7 * out,
        Math.sin(tumble * 0.8 + chance * 5) * 0.9 * out,
        (chance - 0.5) * 2.4 * out + gone * 3,
      );
      const size = (1 - 0.45 * out) * (1 - gone) * 0.01;
      mesh.visible = size > 0.0001;
      mesh.scale.set(width * size, height * size, 1);
    }
  }

  private cut(line: HTMLElement, box: DOMRect): void {
    const style = getComputedStyle(line);
    const rect = line.getBoundingClientRect();
    const rtl = style.direction === 'rtl';
    const fontSize = parseFloat(style.fontSize);
    const margin = Math.ceil(fontSize * 0.12);
    const setUp = (c: CanvasRenderingContext2D) => {
      c.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      if ('letterSpacing' in c) c.letterSpacing = style.letterSpacing;
      c.direction = style.direction as CanvasDirection;
      c.textAlign = 'left';
      c.fillStyle = INK;
    };
    const ruler = document.createElement('canvas').getContext('2d')!;
    setUp(ruler);
    const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = ruler.measureText('x');
    // The same baseline as the print, so nothing jumps when they trade places.
    const baseline = rect.top + (rect.height - up - down) / 2 + up;
    const height = Math.ceil(up + down) + margin * 2;

    let before = '';
    for (const part of splitWord(line.textContent!.trim())) {
      before += part;
      const advance = ruler.measureText(part).width;
      const reached = ruler.measureText(before).width;
      const left = rtl ? rect.right - reached : rect.left + reached - advance;
      const width = Math.ceil(Math.max(advance, fontSize * 0.2)) + margin * 2;

      const canvas = document.createElement('canvas');
      const ratio = Math.min(devicePixelRatio, 1.5);
      canvas.width = Math.ceil(width * ratio);
      canvas.height = Math.ceil(height * ratio);
      const c = canvas.getContext('2d')!;
      c.scale(canvas.width / width, canvas.height / height);
      setUp(c);
      c.fillText(part, margin, margin + up);

      const map = new THREE.CanvasTexture(canvas);
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 4;
      const material = new THREE.MeshBasicMaterial({
        map,
        side: THREE.DoubleSide,
        toneMapped: false,
        alphaTest: 0.3,
        // Blended but not "transparent": the glass only bends what counts as opaque.
        blending: THREE.CustomBlending,
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
      this.pieces.push({
        mesh,
        x: left - margin + width / 2 - box.left,
        y: baseline - up - margin + height / 2 - box.top,
        width,
        height,
        chance: (this.pieces.length * 0.618) % 1,
        seat: 0,
        out: 0,
        gone: 0,
      });
    }
  }

  private animate(box: DOMRect): void {
    // Seats go around in the order the letters already sit, so few paths cross.
    const bearing = (p: Piece) => Math.atan2(box.height / 2 - p.y, p.x - box.width / 2);
    [...this.pieces]
      .sort((a, b) => bearing(a) - bearing(b))
      .forEach((piece, i, all) => (piece.seat = (i / all.length) * Math.PI * 2 - Math.PI));

    // The letters nearest the glass let go first.
    const distance = (p: Piece) => Math.hypot(p.x - box.width / 2, p.y - box.height / 2);
    const order = [...this.pieces].sort((a, b) => distance(a) - distance(b));
    const each = 0.5 / order.length;
    this.timeline = gsap
      .timeline({
        scrollTrigger: {
          trigger: this.heading.closest('section'),
          start: 'top top',
          end: 'bottom top',
          scrub: 0.5,
        },
      })
      .to(order, { out: 1, duration: 1, ease: 'power2.inOut', stagger: each })
      .to(order, { gone: 1, duration: 0.8, ease: 'power2.in', stagger: each }, '-=0.25');
    // The letters fly over these words, so the words step aside.
    if (this.words) {
      this.timeline.fromTo(this.words, { opacity: 1 }, { opacity: 0, duration: 0.35 }, 0.3);
    }
    // Redrawn halfway down the page: start where the scroll already is.
    const trigger = this.timeline.scrollTrigger!;
    trigger.refresh();
    trigger.getTween()?.progress(1);
  }
}
