import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { chevronDownOutline } from 'ionicons/icons';

// Partie d'une page, ouverte au départ, que son titre replie
@Component({
  selector: 'app-collapsible-section',
  templateUrl: 'collapsible-section.component.html',
  styleUrl: 'collapsible-section.component.scss',
  imports: [IonIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class CollapsibleSectionComponent {
  readonly heading = input.required<string>();

  constructor() {
    addIcons({ chevronDownOutline });
  }
}
