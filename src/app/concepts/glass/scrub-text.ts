import { DestroyRef, Directive, ElementRef, afterNextRender, inject } from '@angular/core';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/** Inks a paragraph in word by word as it scrolls up the screen. */
@Directive({ selector: '[appScrubText]' })
export class ScrubText {
  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    let tween: gsap.core.Tween | undefined;
    inject(DestroyRef).onDestroy(() => {
      tween?.scrollTrigger?.kill();
      tween?.kill();
    });

    afterNextRender(() => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.registerPlugin(ScrollTrigger);
      const words = element.textContent!.trim().split(/\s+/);
      const spans = words.map((word) => {
        const span = document.createElement('span');
        span.textContent = word;
        return span;
      });
      element.replaceChildren(...spans.flatMap((span) => [span, ' ']));

      tween = gsap.fromTo(
        spans,
        { opacity: 0.16 },
        {
          opacity: 1,
          ease: 'none',
          duration: 6,
          stagger: 1,
          scrollTrigger: { trigger: element, start: 'top 85%', end: 'bottom 55%', scrub: 0.4 },
        },
      );
      // The fonts change every height above and in the paragraph.
      document.fonts.ready.then(() => tween?.scrollTrigger?.refresh());
    });
  }
}
