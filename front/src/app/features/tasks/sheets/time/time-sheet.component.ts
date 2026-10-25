import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal } from '@angular/core';
import { IonPicker, IonPickerColumn, IonPickerColumnOption, ModalController } from '@ionic/angular';

import { SHEET_ROLES } from '../../../../core/constants/sheet.constants';
import { addMinutes, minutesBetween } from '../../../../core/utils/date.utils';
import { SheetHeaderComponent } from '../../../../core/components/sheet-header/sheet-header.component';
import { DURATIONS, HOURS, MINUTES } from '../../constants/time.constants';
import { TimeRange } from '../../model/task.model';

@Component({
  selector: 'app-time-sheet',
  templateUrl: 'time-sheet.component.html',
  styleUrl: 'time-sheet.component.scss',
  imports: [IonPicker, IonPickerColumn, IonPickerColumnOption, SheetHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimeSheetComponent {
  private readonly modals = inject(ModalController);

  readonly startTime = input<string | null>(null);
  readonly endTime = input<string | null>(null);

  protected readonly hours = HOURS;
  protected readonly minutes = MINUTES;
  protected readonly start = linkedSignal(() => this.startTime() ?? '09:00');
  protected readonly hour = computed(() => this.start().slice(0, 2));
  protected readonly minute = computed(() => this.start().slice(3));
  protected readonly duration = linkedSignal(() => {
    const start = this.startTime();
    const end = this.endTime();
    return start && end ? minutesBetween(start, end) : null;
  });
  protected readonly end = computed(() => {
    const duration = this.duration();
    return duration === null ? null : addMinutes(this.start(), duration);
  });
  protected readonly durations = computed(() =>
    DURATIONS.map((option) => ({ ...option, selected: option.minutes === this.duration() })),
  );
  protected readonly hasTime = computed(() => !!this.startTime());

  protected setHour(value: unknown): void {
    this.start.set(`${String(value)}:${this.minute()}`);
  }

  protected setMinute(value: unknown): void {
    this.start.set(`${this.hour()}:${String(value)}`);
  }

  protected selectDuration(minutes: number | null): void {
    this.duration.set(minutes);
  }

  protected confirm(): void {
    const range: TimeRange = { startTime: this.start(), endTime: this.end() };
    void this.modals.dismiss(range, SHEET_ROLES.confirm);
  }

  protected remove(): void {
    void this.modals.dismiss(null, SHEET_ROLES.remove);
  }
}
