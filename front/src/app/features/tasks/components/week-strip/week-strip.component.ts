import { formatDate } from '@angular/common';
import { ChangeDetectionStrategy, Component, LOCALE_ID, computed, inject, input, output } from '@angular/core';

import { parseIsoDate, weekDays } from '../../../../core/utils/date.utils';
import { dayAriaLabel, dayDotClass } from '../../utils/day-cell.utils';

@Component({
  selector: 'app-week-strip',
  templateUrl: 'week-strip.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WeekStripComponent {
  readonly selectedDay = input.required<string>();
  readonly markedDays = input.required<Set<string>>();
  readonly daySelect = output<string>();

  private readonly locale = inject(LOCALE_ID);

  protected readonly days = computed(() =>
    weekDays(this.selectedDay()).map((iso) => {
      const date = parseIsoDate(iso);
      const selected = iso === this.selectedDay();
      return {
        iso,
        weekday: formatDate(date, 'EEE', this.locale).replace('.', ''),
        number: date.getDate(),
        label: dayAriaLabel(iso, this.locale),
        selected,
        dotClass: dayDotClass(this.markedDays().has(iso), selected),
      };
    }),
  );
}
