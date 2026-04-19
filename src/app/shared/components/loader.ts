import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import gsap from 'gsap';

@Component({
  selector: 'app-loader',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="loader-overlay" [class.fade-out]="isFading">
      <div class="loader-content">
        <div class="spinner">
          <div class="inner-spinner"></div>
        </div>
        <div class="progress-container">
          <div class="progress-bar" [style.width.%]="progress"></div>
        </div>
        <span class="loading-text">INITIALIZING SYSTEM_CORE... {{ progress }}%</span>
      </div>
    </div>
  `,
  styles: [`
    .loader-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: var(--bg-color);
      z-index: 10000;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 1s cubic-bezier(0.19, 1, 0.22, 1);
      opacity: 1;
      visibility: visible;
    }
    .loader-overlay.fade-out {
      opacity: 0;
      visibility: hidden;
    }
    .loader-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2rem;
    }
    .spinner {
      width: 80px;
      height: 80px;
      border: 2px solid rgba(34, 211, 238, 0.1);
      border-radius: 50%;
      position: relative;
      animation: rotate 2s linear infinite;
    }
    .inner-spinner {
      width: 60px;
      height: 60px;
      border: 2px solid transparent;
      border-top-color: var(--accent-cyan);
      border-radius: 50%;
      position: absolute;
      top: 8px;
      left: 8px;
      animation: rotate 1s linear infinite reverse;
    }
    @keyframes rotate {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    .progress-container {
      width: 200px;
      height: 2px;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 2px;
      overflow: hidden;
    }
    .progress-bar {
      height: 100%;
      background: var(--accent-cyan);
      transition: width 0.3s ease;
    }
    .loading-text {
      font-family: 'Outfit';
      font-size: 0.75rem;
      letter-spacing: 4px;
      color: var(--text-secondary);
      text-transform: uppercase;
    }
  `]
})
export class LoaderComponent implements OnInit {
  @Output() loadingComplete = new EventEmitter<void>();
  
  isFading = false;
  progress = 0;

  ngOnInit(): void {
    this.simulateLoading();
  }

  private simulateLoading(): void {
    const interval = setInterval(() => {
      // Fast start, slow end for a "realistic" feel
      const jump = this.progress < 70 ? Math.floor(Math.random() * 20) : Math.floor(Math.random() * 5);
      this.progress += jump;
      
      if (this.progress >= 100) {
        this.progress = 100;
        clearInterval(interval);
        setTimeout(() => this.startFadeOut(), 800);
      }
    }, 200);
  }

  private startFadeOut(): void {
    this.isFading = true;
    // Notify parent after the CSS transition finishes (1s)
    setTimeout(() => {
      this.loadingComplete.emit();
    }, 1000);
  }
}
