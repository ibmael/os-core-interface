import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <nav class="navbar" [class.scrolled]="isScrolled">
      <div class="container nav-content">
        <div class="logo">
          <span class="logo-core"></span>
          <span class="logo-text">OS_CORE</span>
        </div>
        
        <div class="nav-links">
          <a href="#about" class="nav-link"><span>01</span> ARCHITECT</a>
          <a href="#projects" class="nav-link"><span>02</span> DEPLOYMENTS</a>
          <a href="#contact" class="nav-link"><span>03</span> SIGNAL</a>
        </div>
        
        <div class="nav-session">
          <span class="session-label">SECURE_SESSION_ACTIVE</span>
          <div class="session-indicator"></div>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      z-index: 1000;
      padding: 2rem 0;
      transition: all 0.5s cubic-bezier(0.19, 1, 0.22, 1);
    }
    .navbar.scrolled {
      padding: 1rem 0;
      background: rgba(5, 5, 5, 0.8);
      backdrop-filter: blur(20px);
      border-bottom: 1px solid var(--glass-border);
    }
    .nav-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 4rem;
    }
    .logo {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    .logo-core {
      width: 12px;
      height: 12px;
      border: 2px solid var(--accent-cyan);
      transform: rotate(45deg);
    }
    .logo-text {
      font-family: 'Outfit';
      font-weight: 900;
      font-size: 1rem;
      letter-spacing: 0.1em;
    }
    .nav-links {
      display: flex;
      gap: 3rem;
    }
    .nav-link {
      color: var(--text-primary);
      text-decoration: none;
      font-family: 'Outfit';
      font-weight: 700;
      font-size: 0.75rem;
      letter-spacing: 0.15em;
      transition: all 0.3s ease;
      display: flex;
      gap: 0.75rem;
    }
    .nav-link span {
      color: var(--accent-cyan);
      opacity: 0.5;
    }
    .nav-link:hover {
      color: var(--accent-cyan);
      transform: translateY(-2px);
    }
    .nav-session {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    .session-label {
      font-size: 0.6rem;
      letter-spacing: 0.1em;
      color: var(--text-secondary);
    }
    .session-indicator {
      width: 6px;
      height: 6px;
      background: var(--accent-cyan);
      border-radius: 50%;
      box-shadow: 0 0 8px var(--accent-cyan);
    }

    @media (max-width: 1024px) {
      .nav-links, .nav-session {
        display: none;
      }
      .nav-content {
        padding: 0 2rem;
      }
    }
  `]
})
export class NavbarComponent {
  isScrolled = false;

  @HostListener('window:scroll')
  onWindowScroll() {
    this.isScrolled = window.scrollY > 50;
  }
}
