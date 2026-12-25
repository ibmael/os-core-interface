import * as THREE from 'three';

export const PAPER = '#dfe6ee';
export const INK = '#0c1530';
const BLUE = '#1d3fd8';
const PINK = '#ff3d7f';
const BLUSH = '#ffc9d8';
const AMBER = '#ffc247';

const VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uPaper;
  uniform vec2 uSize;
  uniform vec2 uPointer;
  uniform vec2 uDrop;
  uniform float uDropAge;
  uniform float uForce;
  uniform float uTime;
  uniform float uReveal;
  uniform float uLines;
  uniform float uPad;
  uniform float uRepeat;
  uniform float uOffset;
  varying vec2 vUv;

  void main() {
    // Pixels from the top left, like the DOM.
    vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uSize;

    // Moving the pointer stirs the print. A press sends one ring outward.
    vec2 d = p - uPointer;
    float r = length(d) + 0.001;
    p += d / r * sin(r * 0.05 - uTime * 9.0) * exp(-r * r / 42000.0) * uForce * 15.0;
    d = p - uDrop;
    r = length(d) + 0.001;
    float ring = (r - uDropAge * 1100.0) / 110.0;
    p -= d / r * exp(-ring * ring) * exp(-uDropAge * 2.0) * 46.0;

    // Lines rise into place one after another.
    float lineHeight = (uSize.y - uPad * 2.0) / uLines;
    float line = clamp(floor((p.y - uPad) / lineHeight), 0.0, uLines - 1.0);
    float t = clamp(uReveal * (1.0 + 0.25 * (uLines - 1.0)) - line * 0.25, 0.0, 1.0);
    float hidden = pow(1.0 - t, 4.0);
    p.y -= hidden * lineHeight;
    bool blank = hidden > 0.001 && p.y < uPad + line * lineHeight;

    vec2 uv = p / uSize;
    // Printed colour over the paper, whichever colour the paper is just now.
    vec4 ink = texture2D(uMap, vec2(uv.x * uRepeat + uOffset, 1.0 - uv.y));
    vec3 color = ink.rgb + uPaper * (1.0 - ink.a);
    gl_FragColor = vec4(blank ? uPaper : color, 1.0);
    #include <colorspace_fragment>
  }
`;

const plane = () => new THREE.PlaneGeometry(1, 1);

/**
 * One printed element of the page, redrawn inside the scene so the glass can
 * bend it. [data-refract] is empty for a heading, "ticker" for a running line,
 * or the name of a pattern.
 */
export class Print {
  readonly mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private readonly uniforms = {
    uMap: { value: null as THREE.Texture | null },
    uPaper: { value: new THREE.Color(PAPER) },
    uSize: { value: new THREE.Vector2(1, 1) },
    uPointer: { value: new THREE.Vector2(-9999, -9999) },
    uDrop: { value: new THREE.Vector2() },
    uDropAge: { value: 99 },
    uForce: { value: 0 },
    uTime: { value: 0 },
    uReveal: { value: 0 },
    uLines: { value: 1 },
    uPad: { value: 0 },
    uRepeat: { value: 1 },
    uOffset: { value: 0 },
  };
  private drawn = '';
  private wording = '';

  constructor(
    private readonly element: HTMLElement,
    private readonly maxTexture: number,
    private readonly still: boolean,
    /** Shared and mutable, so every print follows the page colour. */
    paper: THREE.Color,
  ) {
    this.mesh = new THREE.Mesh(
      plane(),
      // Opaque on purpose: transmission only sees opaque objects.
      new THREE.ShaderMaterial({
        uniforms: this.uniforms,
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
      }),
    );
    this.uniforms.uPaper.value = paper;
    if (still) this.uniforms.uReveal.value = 1;
  }

  dispose(): void {
    this.uniforms.uMap.value?.dispose();
  }

  press(x: number, y: number): void {
    if (this.still) return;
    const box = this.element.getBoundingClientRect();
    const pad = this.uniforms.uPad.value;
    this.uniforms.uDrop.value.set(x - box.left + this.padX, y - box.top + pad);
    this.uniforms.uDropAge.value = 0;
  }

  update(frame: {
    time: number;
    delta: number;
    height: number;
    pointer: { x: number; y: number };
    force: number;
    drift: number;
    place: (mesh: THREE.Object3D, x: number, y: number) => void;
  }): void {
    const box = this.element.getBoundingClientRect();
    this.mesh.visible = box.bottom > -150 && box.top < frame.height + 150;
    if (!this.mesh.visible) return;

    const u = this.uniforms;
    if (this.kind !== this.drawn) {
      this.draw();
      if (!this.still) u.uReveal.value = 0;
    }
    if (this.kind === '' && this.element.textContent !== this.wording) {
      this.draw();
      this.press(box.left + box.width / 2, box.top + box.height / 2);
    }
    if (box.top < frame.height * 0.88) {
      u.uReveal.value = Math.min(1, u.uReveal.value + frame.delta / 1.25);
    }
    frame.place(this.mesh, box.left + box.width / 2, box.top + box.height / 2);
    u.uPointer.value.set(
      frame.pointer.x - box.left + this.padX,
      frame.pointer.y - box.top + u.uPad.value,
    );
    u.uForce.value = frame.force;
    u.uTime.value = frame.time;
    u.uDropAge.value += frame.delta;
    if (this.element.dataset['drift']) {
      u.uOffset.value =
        (u.uOffset.value + (frame.drift * this.direction * u.uRepeat.value) / u.uSize.value.x) % 1;
    }
  }

  draw(): void {
    const { element, uniforms: u } = this;
    const kind = (this.drawn = this.kind);
    const box = element.getBoundingClientRect();
    const isText = kind === '';
    this.wording = element.textContent!;
    // Room for descenders that hang out of a tight line-height.
    const pad = isText ? Math.ceil(parseFloat(getComputedStyle(element).fontSize) * 0.3) : 0;
    const width = box.width + pad * 2;
    const height = box.height + pad * 2;

    const canvas = document.createElement('canvas');
    const c = canvas.getContext('2d')!;
    const style = getComputedStyle(element);
    const font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    let period = width;
    if (kind === 'ticker') {
      c.font = font;
      period = tickerWidth(c, element.textContent!, height);
    }
    const ratio = Math.min(devicePixelRatio, 2, this.maxTexture / period, this.maxTexture / height);
    canvas.width = Math.max(1, Math.round(period * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    c.scale(canvas.width / period, canvas.height / height);

    if (isText) drawLines(c, element, box, pad);
    else if (kind === 'ticker') {
      c.font = font;
      drawTicker(c, element.textContent!, height);
    } else PATTERNS[kind]?.(c, width, height);

    u.uMap.value?.dispose();
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    texture.premultiplyAlpha = true;
    if (element.dataset['drift']) texture.wrapS = THREE.RepeatWrapping;
    u.uMap.value = texture;
    u.uSize.value.set(width, height);
    u.uPad.value = pad;
    u.uRepeat.value = width / period;
    u.uLines.value = isText ? Math.max(1, element.querySelectorAll('[data-line]').length) : 1;
    this.mesh.scale.set(width * 0.01, height * 0.01, 1);
  }

  private get kind(): string {
    return this.element.dataset['refract'] ?? '';
  }

  /** 1 runs to the left, -1 to the right. */
  private get direction(): number {
    return Number(this.element.dataset['drift']);
  }

  /** Text is padded evenly on every side, patterns not at all. */
  private get padX(): number {
    return this.uniforms.uPad.value;
  }
}

function drawLines(
  c: CanvasRenderingContext2D,
  element: HTMLElement,
  box: DOMRect,
  pad: number,
): void {
  c.fillStyle = INK;
  element.querySelectorAll<HTMLElement>('[data-line]').forEach((line) => {
    const style = getComputedStyle(line);
    const rect = line.getBoundingClientRect();
    c.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    if ('letterSpacing' in c) c.letterSpacing = style.letterSpacing;
    c.direction = style.direction as CanvasDirection;
    c.textAlign = 'left';
    const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = c.measureText('x');
    c.fillText(
      line.textContent!.trim(),
      rect.left - box.left + pad,
      rect.top - box.top + pad + (rect.height - up - down) / 2 + up,
    );
  });
}

const tickerWords = (text: string) => text.split(/[,،]/).map((word) => word.trim());

function tickerWidth(c: CanvasRenderingContext2D, text: string, height: number): number {
  return tickerWords(text).reduce((sum, word) => sum + c.measureText(word).width + height * 0.9, 0);
}

function drawTicker(c: CanvasRenderingContext2D, text: string, height: number): void {
  const colors = [BLUE, PINK, AMBER];
  c.textBaseline = 'middle';
  let x = 0;
  tickerWords(text).forEach((word, i) => {
    c.fillStyle = INK;
    c.fillText(word, x, height * 0.53);
    x += c.measureText(word).width;
    c.fillStyle = colors[i % colors.length];
    c.beginPath();
    c.arc(x + height * 0.45, height / 2, height * 0.2, 0, Math.PI * 2);
    c.fill();
    x += height * 0.9;
  });
}

type Pattern = (c: CanvasRenderingContext2D, w: number, h: number) => void;

/** Simple, hard-edged artwork. It exists to show what the glass does to it. */
const PATTERNS: Record<string, Pattern> = {
  stripes(c, w, h) {
    const colors = [BLUE, BLUSH, INK, AMBER, BLUE, PINK, INK, BLUSH];
    colors.forEach((color, i) => {
      c.fillStyle = color;
      c.fillRect((i * w) / colors.length, 0, w / colors.length + 1, h);
    });
  },
  dots(c, w, h) {
    c.fillStyle = INK;
    c.fillRect(0, 0, w, h);
    const step = w / 11;
    for (let y = 0; y * step < h + step; y++) {
      for (let x = 0; x < 11; x++) {
        const size = 0.12 + 0.3 * (0.5 + 0.5 * Math.sin(x * 0.75 + y * 0.6));
        c.fillStyle = (x * 3 + y * 5) % 7 === 0 ? PINK : AMBER;
        c.beginPath();
        c.arc((x + 0.5) * step, (y + 0.5) * step, step * size, 0, Math.PI * 2);
        c.fill();
      }
    }
  },
  grid(c, w, h) {
    c.fillStyle = BLUE;
    c.fillRect(0, 0, w, h);
    const step = w / 14;
    c.strokeStyle = '#fff';
    c.lineWidth = Math.max(1.5, step * 0.06);
    for (let i = 0; i * step <= Math.max(w, h) + step; i++) {
      c.beginPath();
      c.moveTo(i * step, 0);
      c.lineTo(i * step, h);
      c.moveTo(0, i * step);
      c.lineTo(w, i * step);
      c.stroke();
    }
    c.fillStyle = AMBER;
    [
      [3, 4],
      [9, 2],
      [6, 8],
      [11, 10],
      [1, 12],
    ].forEach(([x, y]) => c.fillRect(x * step, y * step, step, step));
  },
  rings(c, w, h) {
    c.fillStyle = BLUSH;
    c.fillRect(0, 0, w, h);
    const colors = [PINK, BLUSH, INK, BLUSH];
    for (let i = 13; i > 0; i--) {
      c.fillStyle = colors[i % 4];
      c.beginPath();
      c.arc(w / 2, h / 2, (i * Math.max(w, h)) / 18, 0, Math.PI * 2);
      c.fill();
    }
  },
  sun(c, w, h) {
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, INK);
    sky.addColorStop(0.45, BLUE);
    sky.addColorStop(0.75, PINK);
    sky.addColorStop(1, AMBER);
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff6dc';
    c.beginPath();
    c.arc(w / 2, h * 0.52, Math.min(w, h) * 0.3, 0, Math.PI * 2);
    c.fill();
  },
  checks(c, w, h) {
    const step = Math.max(38, w / 26);
    c.fillStyle = '#fff';
    c.fillRect(0, 0, w, h);
    for (let y = 0; y * step < h; y++) {
      for (let x = 0; x * step < w; x++) {
        if ((x + y) % 2) continue;
        c.fillStyle = [INK, INK, BLUE, INK, PINK, INK, INK, AMBER][(x * 5 + y * 3) % 8];
        c.fillRect(x * step, y * step, step, step);
      }
    }
  },
};
