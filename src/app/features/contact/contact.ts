import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MagneticDirective } from '../../core/directives/magnetic';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, MagneticDirective],
  template: `
    <section class="contact" id="contact">
      <div class="container contact-grid">
        <div class="contact-header">
          <span class="section-label">03 / CONTACT</span>
          <h2 class="text-gradient">START_CORE<br>TRANSMISSION</h2>
          <p>Available for high-stakes digital architecture and interaction design protocols.</p>
        </div>
        
        <div class="contact-box glass" data-cursor="TRANSMIT">
          <div class="status-bar">
            <span class="dot"></span> SECURE_CONNECTION_ESTABLISHED
          </div>
          <form class="transmission-form">
            <div class="field">
              <label>SENDER_ID</label>
              <input type="text" placeholder="NAME / COMPANY">
            </div>
            <div class="field">
              <label>SIGNAL_RETURN</label>
              <input type="email" placeholder="EMAIL_ADDRESS">
            </div>
            <div class="field">
              <label>DATA_PACKET</label>
              <textarea rows="4" placeholder="TRANSMIT MESSAGE..."></textarea>
            </div>
            <button class="transmit-btn" appMagnetic>EXECUTE_SEND</button>
          </form>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .contact-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6rem;
      align-items: center;
    }
    h2 {
      font-size: clamp(3rem, 6vw, 5rem);
      margin-bottom: 2rem;
    }
    p {
      color: var(--text-secondary);
      font-size: 1.1rem;
      max-width: 400px;
    }
    .contact-box {
      padding: 3rem;
    }
    .status-bar {
      font-family: 'Outfit';
      font-size: 0.65rem;
      letter-spacing: 0.1rem;
      color: var(--accent-cyan);
      margin-bottom: 3rem;
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .dot {
      width: 6px;
      height: 6px;
      background: var(--accent-cyan);
      border-radius: 50%;
      animation: blink 1s infinite;
    }
    @keyframes blink {
      50% { opacity: 0; }
    }
    .field {
      margin-bottom: 2rem;
    }
    label {
      display: block;
      font-family: 'Outfit';
      font-size: 0.65rem;
      font-weight: 700;
      color: var(--text-secondary);
      margin-bottom: 1rem;
    }
    input, textarea {
      width: 100%;
      background: rgba(255, 255, 255, 0.02);
      border: 1px solid var(--glass-border);
      padding: 1.25rem;
      color: white;
      font-family: 'Inter';
      transition: all 0.3s ease;
    }
    input:focus, textarea:focus {
      outline: none;
      border-color: var(--accent-cyan);
      background: rgba(255, 255, 255, 0.05);
    }
    .transmit-btn {
      width: 100%;
      background: var(--text-primary);
      color: var(--bg-color);
      border: none;
      padding: 1.25rem;
      font-family: 'Outfit';
      font-weight: 900;
      font-size: 0.875rem;
      letter-spacing: 0.1em;
      transition: all 0.3s ease;
      margin-top: 1rem;
      position: relative;
      z-index: 10;
    }
    .transmit-btn:hover {
      background: var(--accent-cyan);
    }

    @media (max-width: 1024px) {
      .contact-grid {
        grid-template-columns: 1fr;
        gap: 4rem;
      }
    }
  `]
})
export class ContactComponent {}
