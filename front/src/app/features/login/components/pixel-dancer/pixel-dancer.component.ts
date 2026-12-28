import { ChangeDetectionStrategy, Component } from '@angular/core';

// Créature du logo en pixel art : elle lance ses pièces, enchaîne deux danses et les rattrape
@Component({
  selector: 'app-pixel-dancer',
  templateUrl: 'pixel-dancer.component.html',
  styleUrl: 'pixel-dancer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PixelDancerComponent {}
