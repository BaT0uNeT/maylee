import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { IonContent, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, optionsOutline, searchOutline } from 'ionicons/icons';

import { DayHeaderComponent } from '../../components/day-header/day-header.component';
import { ProgressCardComponent } from '../../components/progress-card/progress-card.component';
import { TaskCardComponent } from '../../components/task-card/task-card.component';
import { WeekStripComponent } from '../../components/week-strip/week-strip.component';
import { TaskStore } from '../../state/task.store';

@Component({
  selector: 'app-today',
  templateUrl: 'today.page.html',
  imports: [IonContent, IonIcon, DayHeaderComponent, ProgressCardComponent, TaskCardComponent, WeekStripComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TodayPage {
  protected readonly store = inject(TaskStore);
  protected readonly hasItems = computed(() => this.store.dayItems().length > 0);

  constructor() {
    addIcons({ add, optionsOutline, searchOutline });
  }

  protected selectDay(day: string): void {
    this.store.selectDay(day);
  }

  protected toggle(id: string): void {
    this.store.toggle(id);
  }
}
