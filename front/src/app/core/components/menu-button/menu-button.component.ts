import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonIcon, IonMenuToggle } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { menuOutline } from 'ionicons/icons';

// Ouvre le menu des modules ; à poser à gauche du titre
@Component({
  selector: 'app-menu-button',
  templateUrl: 'menu-button.component.html',
  imports: [IonIcon, IonMenuToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex-none' },
})
export class MenuButtonComponent {
  constructor() {
    addIcons({ menuOutline });
  }
}
