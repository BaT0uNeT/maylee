import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { checkmarkOutline, notificationsOutline, repeatOutline, timeOutline } from 'ionicons/icons';

import { CATEGORIES } from '../../constants/categories.constants';
import { CATEGORY_COLOR_CLASSES } from '../../constants/category-colors.constants';
import { PRIORITIES } from '../../constants/priorities.constants';
import { DayItem } from '../../model/task.model';

@Component({
  selector: 'app-task-card',
  templateUrl: 'task-card.component.html',
  imports: [IonIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskCardComponent {
  readonly item = input.required<DayItem>();
  readonly toggle = output();

  protected readonly category = computed(() => CATEGORIES.find((category) => category.id === this.item().categoryId)!);
  protected readonly colors = computed(() => CATEGORY_COLOR_CLASSES[this.category().color]);
  protected readonly priority = computed(() => PRIORITIES[this.item().priority]);
  protected readonly time = computed(() => {
    const { startTime, endTime } = this.item();
    return endTime ? `${startTime} – ${endTime}` : startTime;
  });
  protected readonly checkLabel = computed(() => {
    const { title, done } = this.item();
    return `Marquer « ${title} » comme ${done ? 'à faire' : 'terminée'}`;
  });
  protected readonly dotOn = computed(() => (this.item().done ? 'bg-done-bars' : 'bg-priority-on'));

  constructor() {
    addIcons({ checkmarkOutline, timeOutline, repeatOutline, notificationsOutline });
  }
}
