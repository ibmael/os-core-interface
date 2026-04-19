import { Directive, ElementRef, HostListener, Input, AfterViewInit } from '@angular/core';
import gsap from 'gsap';

@Directive({
  selector: '[appMagnetic]',
  standalone: true
})
export class MagneticDirective implements AfterViewInit {
  @Input() magneticStrength: number = 25;
  @Input() magneticDuration: number = 0.8;

  constructor(private el: ElementRef) {}

  ngAfterViewInit(): void {}

  @HostListener('mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    const rect = this.el.nativeElement.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const deltaX = (event.clientX - centerX) * (this.magneticStrength / 100);
    const deltaY = (event.clientY - centerY) * (this.magneticStrength / 100);

    gsap.to(this.el.nativeElement, {
      x: deltaX,
      y: deltaY,
      duration: this.magneticDuration,
      ease: 'power3.out'
    });
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    gsap.to(this.el.nativeElement, {
      x: 0,
      y: 0,
      duration: this.magneticDuration,
      ease: 'elastic.out(1, 0.3)'
    });
  }
}
