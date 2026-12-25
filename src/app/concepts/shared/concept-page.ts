import {
  DestroyRef,
  Directive,
  ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { openSplash, splashSeen } from './splash';
import type { Stage } from './stage';

/** Starts a concept's scene once its fonts are ready, and tears it down on leave. */
@Directive()
export abstract class ConceptPage {
  protected readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  /** True while the scene is drawing. Without WebGL the plain page still reads fine. */
  protected readonly live = signal(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    let stage: Stage | undefined;
    let destroyed = false;

    afterNextRender(async () => {
      const fonts = Promise.all(this.fonts().map((f) => document.fonts.load(f, 'Aa أب')));
      const patience = new Promise((done) => setTimeout(done, 3000));
      await Promise.race([fonts, patience]).catch(() => undefined);
      if (destroyed) return;
      try {
        stage = this.createStage(this.canvas().nativeElement, this.host);
      } catch (error) {
        console.warn('3D scene unavailable, showing the page without it.', error);
      }
      await splashSeen();
      if (destroyed) return;
      // Started only now, so the scene makes its entrance as the splash opens.
      if (stage) {
        stage.start();
        this.live.set(true);
      }
      openSplash();
    });

    inject(DestroyRef).onDestroy(() => {
      destroyed = true;
      stage?.dispose();
    });
  }

  protected abstract createStage(canvas: HTMLCanvasElement, page: HTMLElement): Stage;
  protected abstract fonts(): string[];
}
