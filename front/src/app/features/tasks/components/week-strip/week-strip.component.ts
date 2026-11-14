import { formatDate } from '@angular/common';
import { ChangeDetectionStrategy, Component, LOCALE_ID, computed, inject, input, output } from '@angular/core';
import { IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { chevronBackOutline, chevronForwardOutline } from 'ionicons/icons';

import { parseIsoDate, todayIso } from '../../../../core/utils/date.utils';
import { dayAriaLabel, dayDotClass } from '../../utils/day-cell.utils';

@Component({
  selector: 'app-week-strip',
  templateUrl: 'week-strip.component.html',
  imports: [IonIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WeekStripComponent {
  readonly week = input.required<string[]>();
  readonly selectedDay = input.required<string>();
  readonly markedDays = input.required<Set<string>>();
  readonly daySelect = output<string>();
  readonly weekChange = output<1 | -1>();

  private readonly locale = inject(LOCALE_ID);
  private readonly today = todayIso();

  protected readonly days = computed(() =>
    this.week().map((iso) => {
      const date = parseIsoDate(iso);
      const selected = iso === this.selectedDay();
      return {
        iso,
        weekday: formatDate(date, 'EEE', this.locale).replace('.', ''),
        number: date.getDate(),
        label: dayAriaLabel(iso, this.locale),
        selected,
        buttonClass: selected
          ? 'bg-primary text-on-primary'
          : iso === this.today
            ? 'bg-transparent text-primary-dark inset-ring-2 inset-ring-primary'
            : iso.slice(0, 7) === this.selectedDay().slice(0, 7)
            ? 'bg-transparent text-ink'
            : 'bg-transparent text-faint',
        dotClass: dayDotClass(this.markedDays().has(iso), selected),
      };
    }),
  );

  constructor() {
    addIcons({ chevronBackOutline, chevronForwardOutline });
  }
}
