import { Component, OnInit, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import gsap from 'gsap';
import { MagneticDirective } from '../../core/directives/magnetic';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [CommonModule, MagneticDirective],
  template: `
    <section class="hero" #heroSection>
      <div class="container hero-layout">
        <div class="hero-text">
          <span class="section-label">EST. 2026 / DIGITAL ARCHITECTURE</span>
          <h1 class="reveal-h1">
            <span class="line line-1">UNSEEN</span>
            <span class="line line-2 text-gradient">DIMENSIONS</span>
          </h1>
          <p class="reveal-p">
            Designing sensory digital experiences through high-performance WebGL and physical computing core systems.
          </p>
          <div class="hero-actions reveal-btns">
            <button class="btn-main" appMagnetic>EXPLORE SYSTEM</button>
            <button class="btn-ghost" appMagnetic>INIT_CONTACT</button>
          </div>
        </div>
        
        <div class="hero-meta">
          <div class="meta-item">
            <span class="meta-label">STATUS</span>
            <span class="meta-value">OPERATIONAL</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">COORDS</span>
            <span class="meta-value">0,0,0 / AXIS</span>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .hero {
      position: relative;
      height: 100vh;
      display: flex;
      align-items: center;
    }
    .hero-layout {
      display: grid;
      grid-template-columns: 1.5fr 1fr;
      align-items: end;
      gap: 4rem;
    }
    h1 {
      font-size: clamp(5rem, 15vw, 12rem);
      margin-left: -0.05em;
      margin-bottom: 2rem;
    }
    .line {
      display: block;
      overflow: hidden;
    }
    p {
      font-size: 1.125rem;
      color: var(--text-secondary);
      max-width: 480px;
      line-height: 1.6;
      margin-bottom: 3rem;
    }
    .hero-actions {
      display: flex;
      gap: 1rem;
    }
    .btn-main {
      background: var(--text-primary);
      color: var(--bg-color);
      border: none;
      padding: 1.25rem 2.5rem;
      font-family: 'Outfit';
      font-weight: 900;
      font-size: 0.875rem;
      letter-spacing: 0.1em;
      transition: all 0.3s ease;
      position: relative;
      z-index: 10;
    }
    .btn-main:hover {
      /* background stays handled by magnetic hover visual state or original style */
    }
    .btn-ghost {
      background: transparent;
      color: var(--text-primary);
      border: 1px solid var(--glass-border);
      padding: 1.25rem 2.5rem;
      font-family: 'Outfit';
      font-weight: 900;
      font-size: 0.875rem;
      letter-spacing: 0.1em;
      transition: all 0.3s ease;
      position: relative;
      z-index: 10;
    }
    .hero-meta {
      display: flex;
      flex-direction: column;
      gap: 2rem;
      padding-bottom: 1rem;
    }
    .meta-label {
      display: block;
      font-size: 0.65rem;
      color: var(--accent-cyan);
      letter-spacing: 0.2rem;
      margin-bottom: 0.5rem;
    }
    .meta-value {
      font-family: 'Outfit';
      font-weight: 700;
      font-size: 0.875rem;
      color: var(--text-primary);
    }

    @media (max-width: 1024px) {
      .hero-layout {
        grid-template-columns: 1fr;
      }
      .hero-meta {
        display: none;
      }
    }
  `]
})
export class HeroComponent implements AfterViewInit {
  ngAfterViewInit(): void {
    const tl = gsap.timeline({ delay: 0.5 });
    
    tl.from('.line-1', { yPercent: 100, duration: 1, ease: 'power4.out' })
      .from('.line-2', { yPercent: 100, duration: 1, ease: 'power4.out' }, '-=0.8')
      .from('.reveal-p', { opacity: 0, y: 30, duration: 1 }, '-=0.5')
      .from('.reveal-btns', { opacity: 0, y: 20, duration: 1 }, '-=0.8')
      .from('.meta-item', { opacity: 0, x: 20, stagger: 0.2, duration: 1 }, '-=0.8');
  }
}
