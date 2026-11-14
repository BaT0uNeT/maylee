import { DestroyRef, Directive, ElementRef, inject, output } from '@angular/core';
import { AnimationController, GestureController } from '@ionic/angular';

// Balayage horizontal : le contenu suit le doigt, sort, puis revient par l'autre côté. Émet 1 (vers la gauche) ou -1
@Directive({ selector: '[appSwipe]' })
export class SwipeDirective {
  readonly swipe = output<1 | -1>();

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly animations = inject(AnimationController);
  private sliding = false;

  constructor() {
    const gesture = inject(GestureController).create({
      el: this.el,
      gestureName: 'swipe',
      direction: 'x',
      gesturePriority: 50,
      canStart: () => !this.sliding,
      onMove: ({ deltaX }) => this.drag(deltaX),
      onEnd: ({ deltaX }) => void this.end(deltaX),
    });
    gesture.enable();
    inject(DestroyRef).onDestroy(() => gesture.destroy());
  }

  private drag(deltaX: number): void {
    this.el.style.transform = `translateX(${deltaX}px)`;
  }

  // Sous le seuil, le contenu revient en place
  private async end(deltaX: number): Promise<void> {
    this.sliding = true;
    if (Math.abs(deltaX) < 60) {
      await this.slide(deltaX, 0);
    } else {
      const direction = deltaX < 0 ? 1 : -1;
      const width = this.el.offsetWidth;
      await this.slide(deltaX, -direction * width);
      this.swipe.emit(direction);
      await this.slide(direction * width, 0);
    }
    this.sliding = false;
  }

  private async slide(from: number, to: number): Promise<void> {
    // Position finale posée d'avance : elle reste en place quand l'animation est retirée
    this.el.style.transform = `translateX(${to}px)`;
    const animation = this.animations
      .create()
      .addElement(this.el)
      .duration(180)
      .easing('ease-out')
      .fromTo('transform', `translateX(${from}px)`, `translateX(${to}px)`);
    await animation.play();
    animation.destroy();
  }
}
