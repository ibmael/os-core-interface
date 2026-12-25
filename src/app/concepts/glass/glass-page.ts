import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ConceptPage } from '../shared/concept-page';
import { ContactForm, FormMoment } from '../shared/contact-form';
import { LINKS, PROJECTS, type Profile } from '../../profile';
import { ProjectArt } from '../shared/project-art';
import { GlassNav } from './glass-nav';
import { GlassStage } from './glass-stage';
import { ScrubText } from './scrub-text';

@Component({
  selector: 'app-glass-page',
  imports: [RouterLink, GlassNav, ContactForm, ProjectArt, ScrubText],
  templateUrl: './glass-page.html',
  styleUrl: './glass-page.css',
  host: { '[class.live]': 'live()', '[class.arabic]': "t.lang === 'ar'" },
})
export class GlassPage extends ConceptPage {
  /** All the words on the page, in the language of the route. */
  protected readonly t: Profile = inject(ActivatedRoute).snapshot.data['profile'];
  protected readonly works = PROJECTS;
  protected readonly portfolio = LINKS.portfolio;
  private readonly digits = new Intl.NumberFormat(this.t.lang === 'ar' ? 'ar-EG' : 'en', {
    useGrouping: false,
  });
  protected readonly year = this.digits.format(new Date().getFullYear());

  protected readonly links = (['about', 'work', 'play', 'contact'] as const).map((id) => ({
    id,
    name: this.t.ui.nav[id],
  }));

  /** Which craft the pinned section is showing, and which nav link is current. */
  protected readonly craft = signal(0);
  protected readonly section = signal('');

  /** The glass takes a new shape for each field of the contact form. */
  protected readonly contactShape = signal(2);
  /** First name typed into the form, short enough for the giant headline. */
  protected readonly visitor = signal('');
  private stage?: GlassStage;

  protected readonly shape = signal(1);
  protected readonly sliders = [
    { id: 'bend', name: this.t.ui.bend, min: 1, max: 1.8, step: 0.01, value: signal(1.36) },
    { id: 'spread', name: this.t.ui.spread, min: 0, max: 20, step: 0.5, value: signal(9) },
    { id: 'spin', name: this.t.ui.spin, min: 0, max: 2, step: 0.05, value: signal(0.3) },
  ];

  private readonly craftSection = viewChild.required<ElementRef<HTMLElement>>('craftSection');

  constructor() {
    super();
    const { documentElement } = inject(DOCUMENT);
    documentElement.lang = this.t.lang;
    documentElement.dir = this.t.dir;
    inject(Title).setTitle(this.t.title);
    inject(Meta).updateTag({ name: 'description', content: this.t.summary });

    const events = new AbortController();
    inject(DestroyRef).onDestroy(() => events.abort());
    afterNextRender(() => {
      const update = () => this.onScroll();
      addEventListener('scroll', update, { passive: true, signal: events.signal });
      update();
    });
  }

  protected createStage(canvas: HTMLCanvasElement, page: HTMLElement) {
    return (this.stage = new GlassStage(canvas, page));
  }

  protected fonts() {
    return this.t.lang === 'ar' ? ['800 100px Alexandria'] : ['700 100px "Familjen Grotesk"'];
  }

  protected greet(name: string): void {
    const first = name.trim().split(/\s+/)[0];
    this.visitor.set(first.length > 9 ? '' : first);
  }

  protected onForm(moment: FormMoment): void {
    if (moment === 'typing') this.stage?.react('nudge');
    else if (moment === 'invalid') this.stage?.react('refuse');
    else if (moment === 'sent') this.stage?.react('burst');
    else this.contactShape.set({ name: 0, email: 1, message: 3 }[moment]);
  }

  protected number(value: number): string {
    return this.digits.format(value);
  }

  /** Unfilled text from the profile. */
  protected isGap(text: string): boolean {
    return text.startsWith('[');
  }

  private onScroll(): void {
    const box = this.craftSection().nativeElement.getBoundingClientRect();
    const progress = -box.top / Math.max(1, box.height - innerHeight);
    const count = this.t.skills.length;
    this.craft.set(Math.max(0, Math.min(count - 1, Math.floor(progress * count))));

    // Process and questions count too, though no link lights up for them.
    const passed = ['about', 'work', 'play', 'process', 'questions', 'contact'].filter((id) => {
      const element = document.getElementById(id);
      return element && element.getBoundingClientRect().top < innerHeight * 0.5;
    });
    this.section.set(passed.at(-1) ?? '');
  }
}
