import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { chevronForwardOutline } from 'ionicons/icons';

// Ligne qui ouvre un choix ; la valeur actuelle est placée entre les balises
@Component({
  selector: 'app-field-row',
  templateUrl: 'field-row.component.html',
  imports: [IonIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class FieldRowComponent {
  readonly icon = input.required<string>();
  readonly label = input.required<string>();
  readonly open = output();

  constructor() {
    addIcons({ chevronForwardOutline });
  }
}
