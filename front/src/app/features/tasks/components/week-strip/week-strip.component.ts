import { formatDate } from '@angular/common';
import { ChangeDetectionStrategy, Component, LOCALE_ID, computed, inject, input, output } from '@angular/core';

import { parseIsoDate, toIsoDate, weekDays } from '../../../../core/utils/date.utils';

@Component({
  selector: 'app-week-strip',
  templateUrl: 'week-strip.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WeekStripComponent {
  readonly selectedDay = input.required<string>();
  readonly markedDays = input.required<Set<string>>();
  readonly select = output<string>();

  private readonly locale = inject(LOCALE_ID);
  private readonly today = toIsoDate(new Date());

  protected readonly days = computed(() =>
    weekDays(this.selectedDay()).map((iso) => {
      const date = parseIsoDate(iso);
      const name = formatDate(date, 'EEEE d MMMM', this.locale);
      const selected = iso === this.selectedDay();
      return {
        iso,
        weekday: formatDate(date, 'EEE', this.locale).replace('.', ''),
        number: date.getDate(),
        label: name.charAt(0).toUpperCase() + name.slice(1) + (iso === this.today ? ", aujourd'hui" : ''),
        selected,
        dotClass: !this.markedDays().has(iso) ? 'bg-transparent' : selected ? 'bg-sun' : 'bg-coral',
      };
    }),
  );
}
