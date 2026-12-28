import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { IonIcon, IonReorder } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { reorderTwoOutline, repeatOutline, timeOutline } from 'ionicons/icons';

import { CheckButtonComponent } from '@core/components/check-button/check-button.component';
import { CATEGORY_COLOR_CLASSES } from '@core/constants/category-colors.constants';
import { PRIORITIES } from '../../constants/priorities.constants';
import { Category, DayItem } from '../../model/task.model';

@Component({
  selector: 'app-task-card',
  templateUrl: 'task-card.component.html',
  imports: [CheckButtonComponent, IonIcon, IonReorder],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskCardComponent {
  readonly item = input.required<DayItem>();
  readonly category = input.required<Category>();
  readonly toggleDone = output();
  readonly open = output();

  protected readonly colors = computed(() => CATEGORY_COLOR_CLASSES[this.category().color]);
  protected readonly priority = computed(() => PRIORITIES[this.item().priority]);
  protected readonly reorderLabel = computed(() => `Déplacer « ${this.item().title} »`);
  protected readonly checkLabel = computed(() => {
    const { title, done } = this.item();
    return `Marquer « ${title} » comme ${done ? 'à faire' : 'terminée'}`;
  });
  protected readonly dotOn = computed(() => (this.item().done ? 'bg-done-bars' : 'bg-priority-on'));

  constructor() {
    addIcons({ reorderTwoOutline, timeOutline, repeatOutline });
  }
}
