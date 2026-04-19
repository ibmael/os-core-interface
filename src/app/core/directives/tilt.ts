import { Directive, ElementRef, HostListener, Input } from '@angular/core';
import gsap from 'gsap';

@Directive({
  selector: '[appTilt]',
  standalone: true
})
export class TiltDirective {
  @Input() tiltAmount: number = 10;

  constructor(private el: ElementRef) {}

  @HostListener('mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    const rect = this.el.nativeElement.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    // Calculate tilt relative to center
    const moveX = (event.clientX - centerX) / (rect.width / 2);
    const moveY = (event.clientY - centerY) / (rect.height / 2);
    
    const rotateY = moveX * this.tiltAmount;
    const rotateX = -moveY * this.tiltAmount;

    gsap.to(this.el.nativeElement, {
      rotateX: rotateX,
      rotateY: rotateY,
      duration: 0.5,
      ease: 'power3.out',
      transformPerspective: 1000,
      transformOrigin: 'center center'
    });
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    gsap.to(this.el.nativeElement, {
      rotateX: 0,
      rotateY: 0,
      duration: 1,
      ease: 'power3.out'
    });
  }
}
