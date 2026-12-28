import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { checkmarkOutline } from 'ionicons/icons';

import { CATEGORY_COLOR_CLASSES } from '../../constants/category-colors.constants';
import { CategoryColor } from '../../model/category-color.model';

// Case ronde à la couleur de sa carte, pour cocher une tâche ou un article
@Component({
  selector: 'app-check-button',
  templateUrl: 'check-button.component.html',
  imports: [IonIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex-none' },
})
export class CheckButtonComponent {
  readonly checked = input.required<boolean>();
  readonly color = input.required<CategoryColor>();
  readonly label = input.required<string>();
  readonly toggleCheck = output();

  protected readonly border = computed(() => CATEGORY_COLOR_CLASSES[this.color()].border);

  constructor() {
    addIcons({ checkmarkOutline });
  }
}
