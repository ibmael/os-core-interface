import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  input,
  signal,
  viewChildren,
} from '@angular/core';
import { RouterLink } from '@angular/router';

/** A glass capsule. One ink bubble slides to the current link, or the one being pointed at. */
@Component({
  selector: 'app-glass-nav',
  imports: [RouterLink],
  template: `
    <header>
      <a class="brand" routerLink="." fragment="top"
        >{{ name()[0] }}<span class="surname"> {{ name()[1] }}</span></a
      >
      <nav [attr.aria-label]="label()" (pointerleave)="pointed.set('')">
        <span
          class="bubble"
          aria-hidden="true"
          [class.away]="!bubble().width"
          [style.width.px]="bubble().width"
          [style.translate]="bubble().left + 'px'"
        ></span>
        @for (link of links(); track link.id) {
          <a
            #anchor
            routerLink="."
            [fragment]="link.id"
            [attr.data-id]="link.id"
            [class.lit]="(pointed() || current()) === link.id"
            [attr.aria-current]="current() === link.id ? 'true' : null"
            (pointerenter)="point($event, link.id)"
            (focus)="pointed.set(link.id)"
            (blur)="pointed.set('')"
            >{{ link.name }}</a
          >
        }
      </nav>
      <a
        class="language"
        [routerLink]="other().path"
        [fragment]="current() || undefined"
        [attr.lang]="other().lang"
        [attr.hreflang]="other().lang"
        >{{ other().name }}</a
      >
      <span class="progress" aria-hidden="true"></span>
    </header>
  `,
  styles: `
    :host {
      position: fixed;
      z-index: 5;
      top: 1rem;
      left: 0;
      right: 0;
      display: grid;
      justify-items: center;
      pointer-events: none;
    }
    header {
      position: relative;
      display: flex;
      align-items: center;
      gap: clamp(0.5rem, 5vw, 5rem);
      max-width: calc(100vw - 1.5rem);
      padding: 0.35rem;
      border-radius: 99px;
      pointer-events: auto;
      color: #0c1530;
      background: linear-gradient(rgb(255 255 255 / 0.9), rgb(255 255 255 / 0.66));
      backdrop-filter: blur(9px) saturate(1.5);
      /* Lit top edge, then the split colours the big glass throws. */
      box-shadow:
        inset 0 1.5px 0 #fff,
        inset 2px 0 1px -0.5px rgb(36 87 255 / 0.5),
        inset -2px 0 1px -0.5px rgb(255 61 127 / 0.55),
        inset 0 -1.5px 1px rgb(255 176 46 / 0.5),
        0 0 0 1px rgb(12 21 48 / 0.1),
        0 10px 30px -12px rgb(12 21 48 / 0.35);
    }
    a {
      color: inherit;
      text-decoration: none;
      border-radius: 99px;
    }
    a:focus-visible {
      outline: 3px solid #2457ff;
      outline-offset: 2px;
    }
    .brand {
      padding-block: 0.45rem;
      padding-inline: 1.1rem 0;
      font-size: 1.15rem;
      font-weight: 700;
      letter-spacing: -0.03em;
      white-space: nowrap;
    }
    nav {
      position: relative;
      display: flex;
    }
    nav a {
      position: relative;
      padding: 0.45rem 1.1rem;
      font-weight: 600;
      letter-spacing: -0.01em;
      transition: color 0.25s;
    }
    .language {
      margin-inline-start: calc(clamp(0.5rem, 5vw, 5rem) * -1 + 0.35rem);
      padding: 0.35rem 0.95rem;
      font-weight: 600;
      box-shadow: inset 0 0 0 1.5px rgb(12 21 48 / 0.25);
      transition:
        color 0.25s,
        background 0.25s;
    }
    .language:lang(ar) {
      font-family: Alexandria, sans-serif;
      font-size: 0.95em;
    }
    .language:hover {
      color: #fff;
      background: #1d3fd8;
    }
    nav a.lit {
      color: #fff;
    }
    .bubble {
      position: absolute;
      inset: 0 auto 0 0;
      border-radius: 99px;
      background: #0c1530;
      box-shadow:
        inset 0 1.5px 0 rgb(255 255 255 / 0.45),
        -1.5px 0 0 #7fe3ff,
        1.5px 0 0 #ff3d7f;
      /* Width settles later than position, so it stretches as it travels. */
      transition:
        translate 0.5s cubic-bezier(0.3, 1.45, 0.45, 1),
        width 0.65s cubic-bezier(0.3, 1.6, 0.5, 1),
        scale 0.35s;
    }
    .bubble.away {
      scale: 0;
    }
    .progress {
      position: absolute;
      left: 1.5rem;
      right: 1.5rem;
      bottom: 0;
      height: 2px;
      border-radius: 9px;
      background: linear-gradient(90deg, #1d3fd8, #ff3d7f, #ffc247);
      transform: scaleX(var(--read, 0));
      transform-origin: var(--start);
    }
    @media (max-width: 800px) {
      .surname {
        display: none;
      }
      .brand {
        font-size: 1rem;
        padding-inline-start: 0.85rem;
      }
      nav a {
        padding: 0.45rem 0.7rem;
        font-size: 0.95rem;
      }
    }
    /* The name is already the headline right below. */
    @media (max-width: 480px) {
      .brand {
        display: none;
      }
      nav a {
        padding-inline: 0.6rem;
      }
      .language {
        margin: 0;
        padding-inline: 0.7rem;
        font-size: 0.9rem;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .bubble {
        transition: none;
      }
    }
  `,
})
export class GlassNav {
  readonly name = input.required<readonly [string, string]>();
  readonly label = input.required<string>();
  readonly lang = input.required<'en' | 'ar'>();
  readonly links = input.required<readonly { id: string; name: string }[]>();
  readonly current = input('');

  /** The same page in the other language. Each is named in its own script. */
  protected readonly other = computed(() =>
    this.lang() === 'ar'
      ? { path: '/', lang: 'en', name: 'English' }
      : { path: '/ar', lang: 'ar', name: 'عربي' },
  );
  protected readonly pointed = signal('');
  protected readonly bubble = signal({ left: 0, width: 0 });

  private readonly anchors = viewChildren<ElementRef<HTMLElement>>('anchor');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly resized = signal(0);

  constructor() {
    afterRenderEffect(() => {
      this.resized();
      const id = this.pointed() || this.current();
      const target = this.anchors().find((a) => a.nativeElement.dataset['id'] === id);
      const { offsetLeft: left, offsetWidth: width } = target?.nativeElement ?? {
        offsetLeft: this.bubble().left,
        offsetWidth: 0,
      };
      const now = this.bubble();
      if (now.left !== left || now.width !== width) this.bubble.set({ left, width });
    });

    const events = new AbortController();
    inject(DestroyRef).onDestroy(() => events.abort());
    afterNextRender(() => {
      const { signal } = events;
      const read = () => {
        const length = document.documentElement.scrollHeight - innerHeight;
        this.host.style.setProperty('--read', String(length > 0 ? scrollY / length : 0));
      };
      addEventListener('scroll', read, { passive: true, signal });
      addEventListener('resize', () => this.resized.update((n) => n + 1), { signal });
      document.fonts?.ready.then(() => this.resized.update((n) => n + 1));
      read();
    });
  }

  /** Touch has no hover, and would leave the bubble stuck on the last link tapped. */
  protected point(event: PointerEvent, id: string): void {
    if (event.pointerType === 'mouse') this.pointed.set(id);
  }
}
