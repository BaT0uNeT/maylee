import { ChangeDetectionStrategy, Component } from '@angular/core';

// Guerrier en pixel art : il lance ses haches, enchaîne deux danses et les rattrape
@Component({
  selector: 'app-pixel-dancer',
  templateUrl: 'pixel-dancer.component.html',
  styleUrl: 'pixel-dancer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PixelDancerComponent {}
