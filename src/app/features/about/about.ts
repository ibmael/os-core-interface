import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="about" id="about">
      <div class="container grid-layout">
        <div class="about-content">
          <span class="section-label">01 / ARCHITECT</span>
          <h2 class="text-gradient">ENGINEERING<br>CURIOSITY</h2>
          <p class="lead">
            We bridge the gap between complex engineering and human sensation.
          </p>
          <p>
            Specializing in WebGL, Three.js, and advanced interaction design, we create systems that don't just work—they breathe. Our process is rooted in the fusion of physical geometry and digital infinity.
          </p>
          
          <div class="stats-row">
            <div class="stat-box">
              <span class="stat-n">12+</span>
              <span class="stat-l">SYSTEMS BUILT</span>
            </div>
            <div class="stat-box">
              <span class="stat-n">99.9%</span>
              <span class="stat-l">UPTIME CORE</span>
            </div>
          </div>
        </div>
        
        <div class="about-side glass">
          <div class="card-header">
            <h3>PROTOCOL_V2.0</h3>
            <div class="pulse"></div>
          </div>
          <ul class="protocol-list">
            <li><span>01</span> GEN_ALGORITHMS</li>
            <li><span>02</span> WEBGL_RENDER_CORE</li>
            <li><span>03</span> GSAP_INTERTIA_ENGINE</li>
            <li><span>04</span> HDR_LIGHT_TRANSPORT</li>
          </ul>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .grid-layout {
      display: grid;
      grid-template-columns: 1.2fr 0.8fr;
      gap: 6rem;
      align-items: center;
    }
    h2 {
      font-size: clamp(3rem, 6vw, 5rem);
      margin-bottom: 2rem;
    }
    .lead {
      font-size: 1.5rem;
      font-weight: 500;
      color: var(--text-primary);
      margin-bottom: 1.5rem;
    }
    p {
      color: var(--text-secondary);
      line-height: 1.8;
      margin-bottom: 3rem;
    }
    .stats-row {
      display: flex;
      gap: 4rem;
    }
    .stat-n {
      display: block;
      font-family: 'Outfit';
      font-size: 3rem;
      font-weight: 900;
    }
    .stat-l {
      font-size: 0.65rem;
      letter-spacing: 0.2em;
      color: var(--accent-cyan);
    }
    .about-side {
      padding: 3rem;
      position: relative;
    }
    .card-header {
      display: flex;
      justify-content: space-between;
      margin-bottom: 3rem;
    }
    .pulse {
      width: 8px;
      height: 8px;
      background: var(--accent-cyan);
      border-radius: 50%;
      box-shadow: 0 0 10px var(--accent-cyan);
      animation: pulse 2s infinite;
    }
    @keyframes pulse {
      0% { opacity: 0.5; transform: scale(1); }
      50% { opacity: 1; transform: scale(1.5); }
      100% { opacity: 0.5; transform: scale(1); }
    }
    .protocol-list {
      list-style: none;
    }
    .protocol-list li {
      padding: 1rem 0;
      border-bottom: 1px solid var(--glass-border);
      font-family: 'Outfit';
      font-weight: 700;
      font-size: 0.875rem;
      letter-spacing: 0.1em;
      display: flex;
      gap: 1.5rem;
    }
    .protocol-list li span {
      color: var(--accent-cyan);
      opacity: 0.5;
    }

    @media (max-width: 1024px) {
      .grid-layout {
        grid-template-columns: 1fr;
        gap: 4rem;
      }
    }
  `]
})
export class AboutComponent {}
