import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TiltDirective } from '../../core/directives/tilt';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [CommonModule, TiltDirective],
  template: `
    <section class="projects" id="projects">
      <div class="container">
        <span class="section-label">02 / PORTFOLIO</span>
        <h2 class="text-gradient section-title">ACTIVE_DEPLOYMENTS</h2>
        
        <div class="work-grid">
          @for (project of projects; track project.id) {
            <div class="work-card glass" appTilt [tiltAmount]="5" data-cursor="VIEW">
              <div class="work-num">0{{ project.id }}</div>
              <div class="work-content">
                <span class="work-cat">{{ project.category }}</span>
                <h3>{{ project.title }}</h3>
                <p>{{ project.description }}</p>
                <div class="work-footer">
                  <div class="work-tags">
                    @for (tag of project.tags; track tag) {
                      <span class="work-tag">{{ tag }}</span>
                    }
                  </div>
                  <button class="work-link">VIEW_OS</button>
                </div>
              </div>
            </div>
          }
        </div>
      </div>
    </section>
  `,
  styles: [`
    .section-title {
      font-size: clamp(3rem, 8vw, 6rem);
      margin-bottom: 5rem;
    }
    .work-grid {
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }
    .work-card {
      display: grid;
      grid-template-columns: 80px 1fr;
      padding: 3rem;
      gap: 3rem;
      transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      transform-style: preserve-3d;
    }
    .work-card:hover {
      background: rgba(255, 255, 255, 0.04);
      border-color: var(--accent-cyan);
    }
    .work-num {
      font-family: 'Outfit';
      font-size: 1.5rem;
      font-weight: 800;
      color: var(--accent-cyan);
      opacity: 0.5;
      transform: translateZ(20px);
    }
    .work-content {
      transform: translateZ(30px);
    }
    .work-cat {
      font-family: 'Outfit';
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.2em;
      color: var(--accent-cyan);
      margin-bottom: 1rem;
      display: block;
    }
    h3 {
      font-size: 2.5rem;
      margin-bottom: 1rem;
    }
    p {
      color: var(--text-secondary);
      max-width: 600px;
      margin-bottom: 2.5rem;
      line-height: 1.6;
    }
    .work-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 2rem;
    }
    .work-tags {
      display: flex;
      gap: 0.75rem;
    }
    .work-tag {
      font-size: 0.7rem;
      color: var(--text-secondary);
      border: 1px solid var(--glass-border);
      padding: 0.4rem 0.8rem;
      border-radius: 4px;
      font-family: 'Outfit';
    }
    .work-link {
      background: transparent;
      color: var(--text-primary);
      border: 1px solid var(--text-primary);
      padding: 0.75rem 1.5rem;
      font-family: 'Outfit';
      font-weight: 900;
      font-size: 0.75rem;
      letter-spacing: 0.1em;
      transition: all 0.3s ease;
    }
    .work-link:hover {
      background: var(--text-primary);
      color: var(--bg-color);
    }

    @media (max-width: 768px) {
      .work-card {
        grid-template-columns: 1fr;
        padding: 2rem;
        gap: 1rem;
      }
      h3 { font-size: 1.75rem; }
    }
  `]
})
export class ProjectsComponent {
  projects = [
    {
      id: 1,
      title: 'SYNAPSE_RENDERER',
      category: 'ENGINE_CORE / WEBGL',
      description: 'Distributed rendering system for complex neural data visualization.',
      tags: ['THREE.JS', 'TYPESCRIPT', 'GLSL']
    },
    {
      id: 2,
      title: 'OBSIDIAN_OS',
      category: 'UX_REVOLUTION / DESIGN',
      description: 'A minimalist operating system interface built for creative deep work.',
      tags: ['ANGULAR', 'GSAP', 'CSS3']
    }
  ];
}
