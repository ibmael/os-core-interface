import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  viewChild,
} from '@angular/core';
import type { ArtKind } from '../../profile';

type Vec3 = [number, number, number];

interface Wave {
  /** Steps from the pressed node to every other node. */
  hops: number[];
  start: number;
}

const HOPS_PER_SECOND = 4.5;
const WAVE_SECONDS = 3;

/**
 * A small live drawing of each project that answers a press: the network
 * carries a signal outward, the stack brings a window to the front.
 */
@Component({
  selector: 'app-project-art',
  template: `<canvas #canvas aria-hidden="true"></canvas>`,
  styles: `
    :host {
      display: block;
    }
    canvas {
      display: block;
      width: 100%;
      height: 100%;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
    }
  `,
})
export class ProjectArt {
  readonly kind = input.required<ArtKind>();
  readonly ink = input('#000');
  readonly accent = input('#f00');
  readonly surface = input('#fff');

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  private readonly nodes = createNodes();
  private readonly links = createLinks(this.nodes);
  private readonly neighbours = this.nodes.map((_, i) =>
    this.links.flatMap(([a, b]) => (a === i ? [b] : b === i ? [a] : [])),
  );
  private points: { x: number; y: number; near: number }[] = [];
  private waves: Wave[] = [];
  private pointer: { x: number; y: number } | null = null;

  /** Window ids from back to front, and where each is drawn while it moves there. */
  private order = [0, 1, 2, 3];
  private readonly slots = [0, 1, 2, 3];
  private lifted = -1;
  private planes: { id: number; x: number; y: number; size: number }[] = [];

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const canvas = this.canvas().nativeElement;
      const context = canvas.getContext('2d');
      if (!context) return;
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      let frame = 0;
      let last = 0;

      const draw = (now: number) => {
        const ratio = Math.min(devicePixelRatio, 2);
        const { clientWidth: w, clientHeight: h } = canvas;
        const pw = Math.round(w * ratio);
        const ph = Math.round(h * ratio);
        if (canvas.width !== pw || canvas.height !== ph) {
          canvas.width = pw;
          canvas.height = ph;
        }
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        context.clearRect(0, 0, w, h);
        const seconds = now / 1000;
        const delta = Math.min(seconds - last, 0.05);
        last = seconds;
        const time = still ? 2 : seconds;
        if (this.kind() === 'network') this.drawNetwork(context, w, h, time, seconds);
        else this.drawStack(context, w, h, time, still ? 1 : 1 - Math.exp(-6 * delta));
        // With reduced motion the drawing holds still and only redraws to answer a press.
        frame = still && !this.waves.length ? 0 : requestAnimationFrame(draw);
      };
      const redraw = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(draw);
      };

      canvas.addEventListener('pointermove', (e) => {
        this.pointer = { x: e.offsetX, y: e.offsetY };
      });
      canvas.addEventListener('pointerleave', () => (this.pointer = null));
      // Click rather than pointerdown, so a swipe over the drawing only scrolls.
      canvas.addEventListener('click', (e) => {
        if (this.kind() === 'network') this.fire(e.offsetX, e.offsetY);
        else this.raise(e.offsetX, e.offsetY);
        redraw();
      });

      const observer = new IntersectionObserver(([entry]) => {
        cancelAnimationFrame(frame);
        if (entry.isIntersecting) redraw();
      });
      observer.observe(canvas);
      destroyRef.onDestroy(() => {
        observer.disconnect();
        cancelAnimationFrame(frame);
      });
    });
  }

  private nearestNode(x: number, y: number): number {
    let best = 0;
    let distance = Infinity;
    this.points.forEach((p, i) => {
      // Between two close ones, prefer the node facing the viewer.
      const d = Math.hypot(p.x - x, p.y - y) - p.near * 12;
      if (d < distance) [best, distance] = [i, d];
    });
    return best;
  }

  private fire(x: number, y: number): void {
    const from = this.nearestNode(x, y);
    const hops = this.nodes.map(() => Infinity);
    hops[from] = 0;
    const queue = [from];
    for (const node of queue) {
      for (const next of this.neighbours[node]) {
        if (hops[next] !== Infinity) continue;
        hops[next] = hops[node] + 1;
        queue.push(next);
      }
    }
    this.waves = [...this.waves.slice(-3), { hops, start: performance.now() / 1000 }];
  }

  private drawNetwork(
    c: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    seconds: number,
  ): void {
    const scale = Math.min(w, h) * 0.4;
    const angle = time * 0.18;
    this.points = this.nodes.map(([x, y, z]) => {
      const rx = x * Math.cos(angle) + z * Math.sin(angle);
      const rz = z * Math.cos(angle) - x * Math.sin(angle);
      const p = 3.2 / (3.2 - rz);
      return {
        x: w / 2 + rx * scale * p,
        y: h / 2 + y * scale * p,
        near: Math.max(0, Math.min(1, (rz + 1.3) / 2.6)),
      };
    });
    const { points } = this;
    this.waves = this.waves.filter((wave) => seconds - wave.start < WAVE_SECONDS);
    const fronts = this.waves.map(({ hops, start }) => ({
      hops,
      at: (seconds - start) * HOPS_PER_SECOND,
    }));

    c.lineCap = 'round';
    for (const [a, b] of this.links) {
      c.strokeStyle = this.ink();
      c.lineWidth = 1.2;
      c.globalAlpha = 0.1 + 0.5 * Math.min(points[a].near, points[b].near);
      c.beginPath();
      c.moveTo(points[a].x, points[a].y);
      c.lineTo(points[b].x, points[b].y);
      c.stroke();

      // The part of this link the signal is crossing right now.
      for (const { hops, at } of fronts) {
        if (hops[a] === hops[b] || hops[a] === Infinity) continue;
        const [from, to] = hops[a] < hops[b] ? [a, b] : [b, a];
        const head = Math.min(1, at - hops[from]);
        const tail = Math.max(0, at - hops[from] - 0.8);
        if (head <= 0 || tail >= 1) continue;
        const along = (t: number): [number, number] => [
          points[from].x + (points[to].x - points[from].x) * t,
          points[from].y + (points[to].y - points[from].y) * t,
        ];
        c.strokeStyle = this.accent();
        c.lineWidth = 4;
        c.globalAlpha = 1;
        c.beginPath();
        c.moveTo(...along(tail));
        c.lineTo(...along(head));
        c.stroke();
      }
    }

    const hovered = this.pointer ? this.nearestNode(this.pointer.x, this.pointer.y) : -1;
    points.forEach((p, i) => {
      // Each node swells as the signal reaches it, then settles.
      const lit = fronts.reduce((most, { hops, at }) => {
        const since = at - hops[i];
        return since < 0 ? most : Math.max(most, Math.exp(-since * 0.9));
      }, 0);
      c.fillStyle = lit > 0.08 || i === hovered ? this.accent() : this.ink();
      c.globalAlpha = Math.max(lit, i === hovered ? 1 : 0.25 + 0.75 * p.near);
      c.beginPath();
      c.arc(p.x, p.y, 1.5 + 3.5 * p.near + lit * 8 + (i === hovered ? 4 : 0), 0, Math.PI * 2);
      c.fill();
    });

    // A few signals always wander along the links.
    c.fillStyle = this.accent();
    c.globalAlpha = 1;
    for (let i = 0; i < 14; i++) {
      const [a, b] = this.links[(i * 17) % this.links.length];
      const t = (time * 0.45 + i * 0.37) % 1;
      c.beginPath();
      c.arc(
        points[a].x + (points[b].x - points[a].x) * t,
        points[a].y + (points[b].y - points[a].y) * t,
        5,
        0,
        Math.PI * 2,
      );
      c.fill();
    }
  }

  /** Bring the pressed window to the front. Pressing the front one sends it to the back. */
  private raise(x: number, y: number): void {
    const hit = [...this.planes].reverse().find((plane) => {
      const u = (x - plane.x) / 0.87;
      const v = (y - plane.y) / 0.5;
      return Math.abs((u + v) / 2) < plane.size && Math.abs((v - u) / 2) < plane.size;
    });
    if (!hit) return;
    const rest = this.order.filter((id) => id !== hit.id);
    const isFront = this.order.at(-1) === hit.id;
    this.order = isFront ? [hit.id, ...rest] : [...rest, hit.id];
    this.lifted = hit.id;
  }

  private drawStack(
    c: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    ease: number,
  ): void {
    const unit = Math.min(w / 5.6, h / 5.3);
    const size = unit * 1.45;
    const travel = this.slots.map((slot, id) => this.order.indexOf(id) - slot);
    travel.forEach((distance, id) => (this.slots[id] += distance * ease));

    this.planes = this.slots
      .map((slot, id) => {
        const lift =
          slot * unit * (0.62 + 0.1 * Math.sin(time * 0.7)) +
          Math.sin(time * 0.9 - slot * 0.7) * unit * 0.08;
        // The moving window swings out to the side so it doesn't cut through the others.
        const aside = id === this.lifted ? Math.min(1, Math.abs(travel[id])) * unit * 1.1 : 0;
        return { id, slot, x: w / 2 + aside, y: h / 2 + unit * 1.05 - lift, size };
      })
      .sort((a, b) => a.slot - b.slot);

    for (const { id, x, y } of this.planes) {
      c.save();
      c.translate(x, y);
      // Isometric plane.
      c.transform(0.87, 0.5, -0.87, 0.5, 0, 0);
      c.beginPath();
      c.roundRect(-size, -size, size * 2, size * 2, unit * 0.16);
      c.fillStyle = id === 3 ? this.accent() : this.surface();
      c.globalAlpha = 0.94;
      c.fill();
      c.globalAlpha = 1;
      c.strokeStyle = this.ink();
      c.lineWidth = 1.5;
      c.stroke();
      c.fillStyle = this.ink();
      drawWindow(c, id, size);
      c.restore();
    }
  }
}

/** Each window holds something different, so you can tell which one moved. */
function drawWindow(c: CanvasRenderingContext2D, id: number, s: number): void {
  if (id === 3) {
    c.beginPath();
    c.arc(0, 0, s * 0.42, 0, Math.PI * 2);
    c.fill();
  } else if (id === 2) {
    for (let row = 0; row < 5; row++) {
      c.fillRect(-s * 0.8, s * (0.68 - row * 0.34), s * (1.5 - ((row * 7) % 5) * 0.2), s * 0.08);
    }
  } else if (id === 1) {
    for (let i = 0; i < 9; i++) {
      const x = -s * 0.78 + (i % 3) * s * 0.55;
      const y = -s * 0.78 + Math.floor(i / 3) * s * 0.55;
      c.fillRect(x, y, s * 0.42, s * 0.42);
    }
  } else {
    [0.5, 0.9, 0.65, 1.2, 1.45].forEach((bar, i) =>
      c.fillRect(-s * 0.78 + i * s * 0.33, s * 0.78 - bar * s, s * 0.2, bar * s),
    );
  }
}

function createNodes(): Vec3[] {
  const count = 84;
  return Array.from({ length: count }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / count;
    const ring = Math.sqrt(1 - y * y);
    const a = i * 2.39996;
    const r = 0.72 + 0.4 * Math.abs(Math.sin(i * 12.9898));
    return [Math.cos(a) * ring * r * 1.15, y * r * 0.95, Math.sin(a) * ring * r];
  });
}

function createLinks(nodes: Vec3[]): [number, number][] {
  const links = new Map<string, [number, number]>();
  nodes.forEach((a, i) => {
    nodes
      .map((b, j) => ({ j, d: Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) }))
      .filter(({ j }) => j !== i)
      .sort((p, q) => p.d - q.d)
      .slice(0, 3)
      .forEach(({ j }) => links.set(`${Math.min(i, j)}-${Math.max(i, j)}`, [i, j]));
  });
  return [...links.values()];
}
