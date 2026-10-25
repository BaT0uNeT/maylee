import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { IonContent } from '@ionic/angular';

import { DayHeaderComponent } from '../../components/day-header/day-header.component';
import { TaskStore } from '../../state/task.store';

@Component({
  selector: 'app-today',
  templateUrl: 'today.page.html',
  imports: [IonContent, DayHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TodayPage {
  protected readonly store = inject(TaskStore);
}
