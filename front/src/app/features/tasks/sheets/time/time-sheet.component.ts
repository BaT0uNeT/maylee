import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal } from '@angular/core';
import { IonPicker, IonPickerColumn, IonPickerColumnOption, ModalController } from '@ionic/angular';

import { SHEET_ROLES } from '../../../../core/constants/sheet.constants';
import { SheetHeaderComponent } from '../../../../core/components/sheet-header/sheet-header.component';
import { HOURS, MINUTES } from '../../constants/time.constants';

@Component({
  selector: 'app-time-sheet',
  templateUrl: 'time-sheet.component.html',
  styleUrl: 'time-sheet.component.scss',
  imports: [IonPicker, IonPickerColumn, IonPickerColumnOption, SheetHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimeSheetComponent {
  private readonly modals = inject(ModalController);

  readonly heading = input('Horaire');
  readonly startTime = input<string | null>(null);
  readonly removable = input(true);

  protected readonly hours = HOURS;
  protected readonly minutes = MINUTES;
  protected readonly start = linkedSignal(() => this.startTime() ?? '09:00');
  protected readonly hour = computed(() => this.start().slice(0, 2));
  protected readonly minute = computed(() => this.start().slice(3));
  protected readonly canRemove = computed(() => this.removable() && !!this.startTime());

  protected setHour(value: unknown): void {
    this.start.set(`${String(value)}:${this.minute()}`);
  }

  protected setMinute(value: unknown): void {
    this.start.set(`${this.hour()}:${String(value)}`);
  }

  protected confirm(): void {
    void this.modals.dismiss(this.start(), SHEET_ROLES.confirm);
  }

  protected remove(): void {
    void this.modals.dismiss(null, SHEET_ROLES.remove);
  }
}
