import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { IonIcon, IonReorder } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { checkmarkOutline, notificationsOutline, reorderTwoOutline, repeatOutline, timeOutline } from 'ionicons/icons';

import { timeRangeLabel } from '../../../../core/utils/date.utils';
import { CATEGORY_COLOR_CLASSES } from '../../constants/category-colors.constants';
import { PRIORITIES } from '../../constants/priorities.constants';
import { DayItem } from '../../model/task.model';
import { categoryById } from '../../utils/category.utils';

@Component({
  selector: 'app-task-card',
  templateUrl: 'task-card.component.html',
  imports: [IonIcon, IonReorder],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskCardComponent {
  readonly item = input.required<DayItem>();
  readonly toggleDone = output();
  readonly open = output();

  protected readonly category = computed(() => categoryById(this.item().categoryId));
  protected readonly colors = computed(() => CATEGORY_COLOR_CLASSES[this.category().color]);
  protected readonly priority = computed(() => PRIORITIES[this.item().priority]);
  protected readonly time = computed(() => timeRangeLabel(this.item().startTime, this.item().endTime));
  protected readonly reorderLabel = computed(() => `Déplacer « ${this.item().title} »`);
  protected readonly checkLabel = computed(() => {
    const { title, done } = this.item();
    return `Marquer « ${title} » comme ${done ? 'à faire' : 'terminée'}`;
  });
  protected readonly dotOn = computed(() => (this.item().done ? 'bg-done-bars' : 'bg-priority-on'));

  constructor() {
    addIcons({ checkmarkOutline, reorderTwoOutline, timeOutline, repeatOutline, notificationsOutline });
  }
}
