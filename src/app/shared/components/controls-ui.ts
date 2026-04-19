import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThreeService } from '../../core/services/three.service';

@Component({
  selector: 'app-controls-ui',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="hud glass" [class.collapsed]="isCollapsed">
      <div class="hud-bar">
        <span class="hud-id">SYSTEM_OS // CORE_INTERFACE</span>
        <button class="toggle-btn" (click)="isCollapsed = !isCollapsed">
          {{ isCollapsed ? '[ + ]' : '[ − ]' }}
        </button>
      </div>

      <div class="hud-main" *ngIf="!isCollapsed">

        <!-- Sliders -->
        <div class="ctrl">
          <div class="ctrl-header">
            <label>PHOTON_INTENSITY</label>
            <span class="ctrl-val">{{ (threeService.settings.bloomStrength * 10).toFixed(0) }} EV</span>
          </div>
          <input type="range" min="0" max="3" step="0.1"
                 [value]="threeService.settings.bloomStrength"
                 (input)="update('bloomStrength', $event)">
        </div>

        <div class="ctrl">
          <div class="ctrl-header">
            <label>AXIS_VELOCITY</label>
            <span class="ctrl-val">{{ (threeService.settings.autoRotationSpeed * 100).toFixed(0) }} rad/s</span>
          </div>
          <input type="range" min="0" max="0.5" step="0.01"
                 [value]="threeService.settings.autoRotationSpeed"
                 (input)="update('autoRotationSpeed', $event)">
        </div>

        <!-- Toggle: Motion Trail -->
        <div class="toggle-row">
          <span class="m-label">MOTION_TRAIL</span>
          <button class="pill-btn" [class.active]="threeService.settings.afterimageActive"
                  (click)="toggleAfterImage()">
            {{ threeService.settings.afterimageActive ? 'ON' : 'OFF' }}
          </button>
        </div>

        <!-- Live Monitors -->
        <div class="system-monitor">
          <div class="monitor-row">
            <span class="m-label">MOUSE_XY</span>
            <span class="m-val text-cyan">{{ mouseX }}, {{ mouseY }}</span>
          </div>
          <div class="monitor-row">
            <span class="m-label">CORE_FPS</span>
            <span class="m-val" [class.text-red]="fps < 30">{{ fps }}</span>
          </div>
          <div class="monitor-row">
            <span class="m-label">ACTIVE_SECTION</span>
            <span class="m-val text-cyan">{{ activeSection }}</span>
          </div>
          <div class="monitor-row">
            <span class="m-label">SIGNAL_STR</span>
            <span class="m-val">{{ signalStrength }}%</span>
          </div>
        </div>

        <!-- Hint -->
        <p class="hint">CLICK anywhere to spark ✦</p>
      </div>
    </div>
  `,
  styles: [`
    .hud {
      position: fixed;
      bottom: 4rem;
      left: 4rem;
      width: 320px;
      padding: 2rem;
      z-index: 1001;
      font-family: 'Outfit';
      transition: all 0.6s cubic-bezier(0.19, 1, 0.22, 1);
    }
    .hud.collapsed {
      width: 240px;
      padding: 1.5rem;
    }
    .hud-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }
    .collapsed .hud-bar { margin-bottom: 0; }
    .hud-id {
      font-size: 0.65rem;
      letter-spacing: 0.15em;
      color: var(--accent-cyan);
      font-weight: 800;
    }
    .toggle-btn {
      background: transparent;
      border: none;
      color: var(--text-secondary);
      font-family: 'Outfit';
      font-size: 0.75rem;
      font-weight: 700;
      cursor: none;
    }
    .hud-main {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
    .ctrl-header {
      display: flex;
      justify-content: space-between;
      margin-bottom: 0.75rem;
    }
    label {
      font-size: 0.6rem;
      letter-spacing: 0.1em;
      color: var(--text-secondary);
      font-weight: 700;
    }
    .ctrl-val {
      font-size: 0.6rem;
      color: var(--accent-cyan);
      font-weight: 900;
    }
    input[type="range"] {
      -webkit-appearance: none;
      width: 100%;
      height: 2px;
      background: var(--glass-border);
      cursor: none;
    }
    input[type="range"]::-webkit-slider-thumb {
      -webkit-appearance: none;
      width: 8px;
      height: 8px;
      background: var(--accent-cyan);
      border-radius: 50%;
      box-shadow: 0 0 10px var(--accent-cyan);
    }
    .toggle-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .pill-btn {
      background: transparent;
      border: 1px solid var(--glass-border);
      color: var(--text-secondary);
      font-family: 'Outfit';
      font-size: 0.6rem;
      font-weight: 900;
      padding: 0.3rem 0.75rem;
      letter-spacing: 0.1em;
      cursor: none;
      transition: all 0.3s ease;
    }
    .pill-btn.active {
      background: var(--accent-cyan);
      color: var(--bg-color);
      border-color: var(--accent-cyan);
      box-shadow: 0 0 12px var(--accent-cyan);
    }
    .system-monitor {
      padding-top: 1.5rem;
      border-top: 1px solid var(--glass-border);
      display: flex;
      flex-direction: column;
      gap: 0.7rem;
    }
    .monitor-row {
      display: flex;
      justify-content: space-between;
    }
    .m-label {
      font-size: 0.55rem;
      color: var(--text-secondary);
      letter-spacing: 0.05em;
    }
    .m-val {
      font-size: 0.55rem;
      font-weight: 700;
    }
    .text-cyan { color: var(--accent-cyan); }
    .text-red  { color: #ff4444; }
    .hint {
      font-size: 0.5rem;
      color: var(--text-secondary);
      letter-spacing: 0.1em;
      opacity: 0.5;
      text-align: center;
    }

    @media (max-width: 768px) {
      .hud { left: 2rem; bottom: 2rem; width: calc(100% - 4rem); }
    }
  `]
})
export class ControlsUIComponent implements OnInit {
  isCollapsed = false;
  signalStrength = 98;
  mouseX = 0;
  mouseY = 0;
  fps = 60;
  activeSection = 'HERO';

  constructor(public threeService: ThreeService) {}

  ngOnInit(): void {
    setInterval(() => {
      this.signalStrength = 95 + Math.floor(Math.random() * 5);
      this.fps = 58 + Math.floor(Math.random() * 4);
    }, 2000);

    window.addEventListener('mousemove', (e) => {
      this.mouseX = e.clientX;
      this.mouseY = e.clientY;
    });

    // Track active section for the HUD
    const sectionNames: Record<string, string> = {
      'app-hero': 'HERO',
      'about': 'ARCHITECT',
      'projects': 'DEPLOYMENTS',
      'contact': 'SIGNAL'
    };
    const sectionIds = ['#about', '#projects', '#contact'];

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = (entry.target.id || entry.target.tagName.toLowerCase());
          this.activeSection = sectionNames[id] ?? id.toUpperCase();
        }
      });
    }, { threshold: 0.4 });

    sectionIds.forEach((sel) => {
      const el = document.querySelector(sel);
      if (el) observer.observe(el);
    });
  }

  update(key: string, event: any) {
    this.threeService.updateSettings(key, parseFloat(event.target.value));
  }

  toggleAfterImage() {
    const next = !this.threeService.settings.afterimageActive;
    this.threeService.updateSettings('afterimageActive', next);
  }
}
