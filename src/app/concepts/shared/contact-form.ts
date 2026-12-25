import { Component, ElementRef, computed, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CONTACT_ENDPOINT, FormText, LINKS } from '../../profile';

type Field = 'name' | 'email' | 'message';

/** What just happened in the form, so the scene can respond to it. */
export type FormMoment = Field | 'typing' | 'invalid' | 'sent';

@Component({
  selector: 'app-contact-form',
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="send()" novalidate>
      @for (field of fields(); track field.id) {
        <div class="field" [class]="field.id" [class.done]="done()[field.id]">
          @if (field.id === 'message') {
            <textarea
              id="message"
              rows="3"
              placeholder=" "
              formControlName="message"
              [attr.aria-invalid]="invalid('message')"
              [attr.aria-describedby]="invalid('message') ? 'message-error' : null"
              (focus)="moment.emit('message')"
              (input)="moment.emit('typing')"
            ></textarea>
          } @else {
            <input
              [id]="field.id"
              [type]="field.id === 'email' ? 'email' : 'text'"
              [autocomplete]="field.id"
              placeholder=" "
              [formControlName]="field.id"
              [attr.aria-invalid]="invalid(field.id)"
              [attr.aria-describedby]="invalid(field.id) ? field.id + '-error' : null"
              (focus)="moment.emit(field.id)"
              (input)="moment.emit('typing')"
            />
          }
          <label [for]="field.id">{{ field.label }}</label>
          <span class="line" aria-hidden="true"></span>
          <svg class="tick" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1" />
          </svg>
          @if (invalid(field.id)) {
            <p class="error" [id]="field.id + '-error'">{{ field.error }}</p>
          }
        </div>
      }
      <button type="submit" [disabled]="status() === 'sending'" [style.--filled]="filled()">
        <span>{{ status() === 'sending' ? text().sending : text().send }}</span>
      </button>
      <p class="status" role="status">
        @switch (status()) {
          @case ('sent') {
            {{ text().sent }}
          }
          @case ('failed') {
            {{ text().failed }}
          }
          @case ('mail') {
            {{ text().mail }}
          }
        }
      </p>
    </form>
  `,
  styles: `
    form {
      display: grid;
      gap: 0.75rem;
      padding: clamp(1.5rem, 2.6vw, 2.5rem);
      border-radius: 2rem;
      color: #fff;
      background: #1d3fd8;
    }
    .field {
      --accent: #ffc247;
      position: relative;
      padding-top: 1.6rem;
    }
    .email {
      --accent: #ffc9d8;
    }
    .message {
      --accent: #7fe3ff;
    }
    input,
    textarea {
      display: block;
      width: 100%;
      font: inherit;
      font-size: 1.5rem;
      font-weight: 600;
      letter-spacing: -0.02em;
      line-height: 1.35;
      color: inherit;
      caret-color: var(--accent);
      background: none;
      border: 0;
      border-radius: 0;
      border-bottom: 2px solid rgb(255 255 255 / 0.55);
      padding-block: 0.35rem 0.7rem;
      padding-inline: 0 2.5rem;
      outline: none;
      resize: none;
    }
    textarea {
      field-sizing: content;
      min-height: 3.2lh;
      max-height: 9lh;
    }
    input:-webkit-autofill {
      -webkit-text-fill-color: #fff;
      transition: background-color 99999s;
    }

    /* The label rests in the field, then steps up out of the way. */
    label {
      position: absolute;
      inset-inline-start: 0;
      top: 1.95rem;
      font-size: 1.5rem;
      font-weight: 600;
      letter-spacing: -0.02em;
      line-height: 1.35;
      transform-origin: var(--start) top;
      transition:
        transform 0.45s cubic-bezier(0.2, 1.4, 0.4, 1),
        color 0.25s;
      pointer-events: none;
    }
    :is(input, textarea):focus ~ label,
    :is(input, textarea):not(:placeholder-shown) ~ label {
      transform: translateY(-1.75rem) scale(0.7);
    }
    :is(input, textarea):focus ~ label {
      color: var(--accent);
    }
    .line {
      display: block;
      height: 5px;
      margin-top: -5px;
      position: relative;
      border-radius: 9px;
      background: var(--accent);
      transform: scaleX(0);
      transform-origin: var(--start);
      transition: transform 0.55s cubic-bezier(0.2, 0.9, 0.2, 1);
    }
    :is(input, textarea):focus ~ .line,
    .done .line {
      transform: scaleX(1);
    }
    .tick {
      position: absolute;
      inset-inline-end: 0;
      top: 2rem;
      width: 1.8rem;
      fill: none;
      stroke: var(--accent);
      stroke-width: 3;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .tick path {
      stroke-dasharray: 1;
      stroke-dashoffset: 1;
      opacity: 0;
      transition: stroke-dashoffset 0.4s 0.1s;
    }
    .done .tick path {
      stroke-dashoffset: 0;
      opacity: 1;
    }
    [aria-invalid='true'] {
      border-bottom-color: #ffc9d8;
    }
    .error {
      margin-top: 0.5rem;
      font-size: 1rem;
      font-weight: 600;
      color: #ffd9e3;
    }

    /* The button fills up as the fields do. */
    button {
      position: relative;
      overflow: hidden;
      margin-top: 1.25rem;
      font: inherit;
      font-size: 1.35rem;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: #0c1530;
      background: #fff;
      border: 0;
      border-radius: 99px;
      padding: 1.1rem 1.7rem;
      cursor: pointer;
      transition: transform 0.3s cubic-bezier(0.2, 1.8, 0.4, 1);
    }
    button::before {
      content: '';
      position: absolute;
      inset: 0;
      background: #ffc247;
      transform: scaleX(var(--filled));
      transform-origin: var(--start);
      transition: transform 0.7s cubic-bezier(0.2, 0.9, 0.2, 1);
    }
    button span {
      position: relative;
    }
    button:hover {
      transform: scale(1.02);
    }
    button:active {
      transform: scale(0.96);
    }
    button:focus-visible {
      outline: 3px solid #fff;
      outline-offset: 4px;
    }
    button:disabled {
      cursor: progress;
      opacity: 0.75;
    }
    .status {
      overflow-wrap: anywhere;
      font-weight: 600;
    }
    .status:empty {
      display: none;
    }
    @media (prefers-reduced-motion: reduce) {
      *,
      button::before {
        transition: none !important;
      }
    }
  `,
})
export class ContactForm {
  readonly moment = output<FormMoment>();
  readonly nameChange = output<string>();

  readonly text = input.required<FormText>();

  protected readonly fields = computed(() =>
    (['name', 'email', 'message'] as const).map((id) => ({ id, ...this.text()[id] })),
  );

  protected readonly status = signal<'idle' | 'sending' | 'sent' | 'failed' | 'mail'>('idle');
  protected readonly submitted = signal(false);
  protected readonly done = signal({ name: false, email: false, message: false });
  protected readonly filled = computed(
    () => Object.values(this.done()).filter(Boolean).length / this.fields().length,
  );

  protected readonly form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: Validators.required }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    message: new FormControl('', { nonNullable: true, validators: Validators.required }),
  });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      const { name, email, message } = this.form.controls;
      this.nameChange.emit(name.value);
      this.done.set({ name: name.valid, email: email.valid, message: message.valid });
    });
  }

  protected invalid(name: Field): boolean {
    return this.submitted() && !this.done()[name];
  }

  /** The visitor sends it from their own mail app, so no server is needed. */
  private openMail(): void {
    const { name, email, message } = this.form.getRawValue();
    const link = document.createElement('a');
    const subject = encodeURIComponent(name);
    const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
    link.href = `mailto:${LINKS.email}?subject=${subject}&body=${body}`;
    link.click();
  }

  protected async send(): Promise<void> {
    this.submitted.set(true);
    this.status.set('idle');
    if (this.form.invalid) {
      const first = this.fields().find(({ id }) => this.form.controls[id].invalid)!;
      this.host.querySelector<HTMLElement>(`#${first.id}`)?.focus();
      this.moment.emit('invalid');
      return;
    }
    if (!CONTACT_ENDPOINT) {
      this.openMail();
      this.status.set('mail');
      this.moment.emit('sent');
      return;
    }
    this.status.set('sending');
    try {
      const response = await fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.form.getRawValue()),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      this.form.reset();
      this.submitted.set(false);
      this.status.set('sent');
      this.moment.emit('sent');
    } catch {
      this.status.set('failed');
      this.moment.emit('invalid');
    }
  }
}
