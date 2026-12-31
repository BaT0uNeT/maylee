import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, LOCALE_ID, computed, inject, input, linkedSignal, resource } from '@angular/core';
import { IonIcon, IonSpinner, ModalController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { chevronBackOutline, chevronForwardOutline } from 'ionicons/icons';

import { SHEET_ROLES } from '@core/constants/sheet.constants';
import { SwipeDirective } from '@core/directives/swipe.directive';
import { monthDays, parseIsoDate, startOfMonth, todayIso, weekDays } from '@core/utils/date.utils';
import { SheetHeaderComponent } from '@core/components/sheet-header/sheet-header.component';
import { TaskService } from '../../services/task.service';
import { dayAriaLabel, dayDotClass } from '../../utils/day-cell.utils';

@Component({
  selector: 'app-day-picker-sheet',
  templateUrl: 'day-picker-sheet.component.html',
  imports: [DatePipe, IonIcon, IonSpinner, SheetHeaderComponent, SwipeDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DayPickerSheetComponent {
  private readonly tasks = inject(TaskService);
  private readonly modals = inject(ModalController);
  private readonly locale = inject(LOCALE_ID);
  private readonly today = todayIso();

  readonly day = input.required<string>();
  // Ouverte depuis un formulaire : « Choisir ce jour »
  readonly fromForm = input(false);

  protected readonly picked = linkedSignal(() => this.day());
  protected readonly confirmLabel = computed(() => (this.fromForm() ? 'Choisir ce jour' : 'Voir ce jour'));
  protected readonly month = linkedSignal(() => startOfMonth(this.day()));
  protected readonly monthDate = computed(() => parseIsoDate(this.month()));
  protected readonly weekdays = computed(() => weekDays(this.month()).map(parseIsoDate));
  private readonly days = computed(() => monthDays(this.month()));
  private readonly markedDays = resource({
    params: () => this.days(),
    loader: ({ params }) => this.tasks.listDates(params[0], params[params.length - 1]),
    defaultValue: [] as string[],
  });
  protected readonly loading = this.markedDays.isLoading;
  protected readonly cells = computed(() => {
    const marked = new Set(this.markedDays.hasValue() ? this.markedDays.value() : []);
    return this.days().map((iso) => {
      const date = parseIsoDate(iso);
      const picked = iso === this.picked();
      const today = iso === this.today;
      return {
        iso,
        number: date.getDate(),
        label: dayAriaLabel(iso, this.locale),
        picked,
        cellClass: picked
          ? 'bg-primary font-extrabold text-on-primary'
          : today
            ? 'bg-transparent font-extrabold text-primary-dark inset-ring-2 inset-ring-primary'
            : iso.slice(0, 7) === this.month().slice(0, 7)
              ? 'bg-transparent font-semibold text-ink'
              : 'bg-transparent font-semibold text-faint',
        dotClass: dayDotClass(marked.has(iso), picked),
      };
    });
  });

  constructor() {
    addIcons({ chevronBackOutline, chevronForwardOutline });
  }

  protected changeMonth(months: number): void {
    this.month.update((month) => startOfMonth(month, months));
  }

  protected pick(day: string): void {
    this.picked.set(day);
  }

  protected chooseToday(): void {
    void this.modals.dismiss(this.today, SHEET_ROLES.confirm);
  }

  protected confirm(): void {
    void this.modals.dismiss(this.picked(), SHEET_ROLES.confirm);
  }
}
