import { Component, ElementRef, HostListener, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThreeService } from '../core/services/three.service';

@Component({
  selector: 'app-three-scene',
  standalone: true,
  imports: [CommonModule],
  template: `
    <canvas #canvas class="three-canvas"
      (pointerdown)="onPointerDown($event)"
      (pointermove)="onPointerMove($event)"
      (pointerup)="onPointerUp($event)"
      (pointerleave)="onPointerUp($event)">
    </canvas>
  `,
  styles: [`
    .three-canvas {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      z-index: 0;
      pointer-events: auto; /* Allow interaction */
      touch-action: none;   /* Prevent scrolling while dragging 3D */
    }
  `]
})
export class ThreeSceneComponent implements OnInit, AfterViewInit {
  @ViewChild('canvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  constructor(private threeService: ThreeService) {}

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    this.threeService.init(this.canvasRef);
  }

  @HostListener('window:resize')
  onResize(): void {
    this.threeService.onResize();
  }

  onPointerDown(event: PointerEvent): void {
    this.threeService.handlePointerDown(event.clientX, event.clientY);
  }

  onPointerMove(event: PointerEvent): void {
    this.threeService.handlePointerMove(event.clientX, event.clientY);
  }

  onPointerUp(event: PointerEvent): void {
    this.threeService.handlePointerUp();
  }
}
