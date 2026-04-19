import { Component, signal, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { NavbarComponent } from './shared/components/navbar';
import { ThreeSceneComponent } from './three/three-scene';
import { HeroComponent } from './features/hero/hero';
import { AboutComponent } from './features/about/about';
import { ProjectsComponent } from './features/projects/projects';
import { ContactComponent } from './features/contact/contact';
import { LoaderComponent } from './shared/components/loader';
import { ControlsUIComponent } from './shared/components/controls-ui';
import { ThreeService } from './core/services/three.service';

import { MagneticDirective } from './core/directives/magnetic';
import { TiltDirective } from './core/directives/tilt';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule, 
    RouterOutlet, 
    NavbarComponent, 
    ThreeSceneComponent,
    HeroComponent,
    AboutComponent,
    ProjectsComponent,
    ContactComponent,
    LoaderComponent,
    ControlsUIComponent,
    MagneticDirective,
    TiltDirective
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements AfterViewInit {
  @ViewChild('cursor') cursor!: ElementRef;
  @ViewChild('follower') follower!: ElementRef;
  @ViewChild('cursorLabel') cursorLabel!: ElementRef;

  title = signal('3dlandingpage');
  isLoading = signal(true);

  constructor(private threeService: ThreeService) {}

  ngAfterViewInit(): void {
    this.initCustomCursor();
    this.initScrollAnimations();
  }

  onLoadingComplete(): void {
    this.isLoading.set(false);
    this.playIntroAnimations();
  }

  private playIntroAnimations(): void {
    const tl = gsap.timeline();
    tl.from('.navbar', { y: -100, opacity: 0, duration: 1, ease: 'power3.out' })
      .from('.hud', { x: -100, opacity: 0, duration: 1, ease: 'power3.out' }, "-=0.5");
  }

  private initCustomCursor(): void {
    if (window.matchMedia('(pointer: fine)').matches) {
      window.addEventListener('mousemove', (e) => {
        gsap.to(this.cursor.nativeElement, {
          x: e.clientX,
          y: e.clientY,
          duration: 0.1
        });
        gsap.to(this.follower.nativeElement, {
          x: e.clientX,
          y: e.clientY,
          duration: 0.3
        });

        // Contextual Cursor Logic
        const target = e.target as HTMLElement;
        const cursorLabel = target?.closest('[data-cursor]')?.getAttribute('data-cursor') || 
                           document.body.getAttribute('data-cursor');
        
        if (cursorLabel) {
          this.cursorLabel.nativeElement.innerText = cursorLabel;
          gsap.to(this.follower.nativeElement, { scale: 3, opacity: 0.8, duration: 0.3 });
          gsap.to(this.cursorLabel.nativeElement, { opacity: 1, duration: 0.3 });
        } else {
          this.cursorLabel.nativeElement.innerText = '';
          gsap.to(this.follower.nativeElement, { scale: 1, opacity: 0.4, duration: 0.3 });
          gsap.to(this.cursorLabel.nativeElement, { opacity: 0, duration: 0.3 });
        }
      });

      // Cursor expansion on buttons
      window.addEventListener('mouseover', (e: MouseEvent) => {
        const target = e.target as HTMLElement;
        if (target.tagName === 'BUTTON' || target.tagName === 'A' || target.closest('.glass')) {
          gsap.to(this.follower.nativeElement, { scale: 1.5, opacity: 0.6 , duration: 0.3});
        }
      });

      window.addEventListener('mouseout', (e: MouseEvent) => {
        const target = e.target as HTMLElement;
        if (target.tagName === 'BUTTON' || target.tagName === 'A' || target.closest('.glass')) {
          gsap.to(this.follower.nativeElement, { scale: 1, opacity: 0.4 , duration: 0.3});
        }
      });
    }
  }

  private initScrollAnimations(): void {
    // ── Global camera depth ──
    ScrollTrigger.create({
      trigger: 'body',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1,
      onUpdate: (self) => this.threeService.updateOnScroll(self.progress)
    });

    // ── GLTF: Zoom In + Color Change on About ──
    ScrollTrigger.create({
      trigger: '#about',
      start: 'top 60%',
      end: 'bottom 40%',
      onEnter:     () => this.threeService.playAboutAnimation(),
      onLeave:     () => this.threeService.revertAboutAnimation(),
      onEnterBack: () => this.threeService.playAboutAnimation(),
      onLeaveBack: () => this.threeService.revertAboutAnimation(),
    });

    // ── Section Color Themes ──
    const sections: Array<{ id: string; theme: 'hero' | 'about' | 'projects' | 'contact' }> = [
      { id: 'app-hero',     theme: 'hero'     },
      { id: '#about',       theme: 'about'    },
      { id: '#projects',    theme: 'projects' },
      { id: '#contact',     theme: 'contact'  },
    ];

    sections.forEach(({ id, theme }) => {
      ScrollTrigger.create({
        trigger: id,
        start: 'top 50%',
        end: 'bottom 50%',
        onEnter:     () => this.threeService.applySectionTheme(theme),
        onEnterBack: () => this.threeService.applySectionTheme(theme),
      });
    });

    // ── Glass card reveals per section ──
    gsap.utils.toArray('section').forEach((section: any) => {
      gsap.from(section.querySelectorAll('.glass'), {
        scrollTrigger: {
          trigger: section,
          start: 'top 80%',
          toggleActions: 'play none none reverse'
        },
        opacity: 0,
        y: 50,
        duration: 1,
        stagger: 0.2,
        ease: 'power3.out'
      });
    });
  }
}
