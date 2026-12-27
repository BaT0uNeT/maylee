import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { calendarOutline, settingsOutline } from 'ionicons/icons';

import { MenuButtonComponent } from '@core/components/menu-button/menu-button.component';
import { addDays, parseIsoDate, todayIso } from '@core/utils/date.utils';

@Component({
  selector: 'app-day-header',
  templateUrl: 'day-header.component.html',
  imports: [DatePipe, IonIcon, MenuButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DayHeaderComponent {
  readonly day = input.required<string>();
  readonly openCalendar = output();
  readonly openSettings = output();

  protected readonly today = todayIso();
  protected readonly yesterday = addDays(this.today, -1);
  protected readonly tomorrow = addDays(this.today, 1);
  protected readonly date = computed(() => parseIsoDate(this.day()));
  // Hors Hier / Aujourd'hui / Demain, le titre porte déjà la date
  protected readonly isRelative = computed(() => [this.yesterday, this.today, this.tomorrow].includes(this.day()));

  constructor() {
    addIcons({ calendarOutline, settingsOutline });
  }
}
