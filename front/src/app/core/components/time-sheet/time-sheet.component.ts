import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal } from '@angular/core';
import { IonPicker, IonPickerColumn, IonPickerColumnOption, ModalController } from '@ionic/angular';

import { SHEET_ROLES } from '../../constants/sheet.constants';
import { HOURS, MINUTES } from '../../constants/time.constants';
import { SheetHeaderComponent } from '../sheet-header/sheet-header.component';

// Choix d'une heure HH:mm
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
  readonly time = input<string | null>(null);
  readonly removable = input(true);

  protected readonly hours = HOURS;
  protected readonly minutes = MINUTES;
  protected readonly picked = linkedSignal(() => this.time() ?? '09:00');
  protected readonly hour = computed(() => this.picked().slice(0, 2));
  protected readonly minute = computed(() => this.picked().slice(3));
  protected readonly canRemove = computed(() => this.removable() && !!this.time());

  protected setHour(value: unknown): void {
    this.picked.set(`${String(value)}:${this.minute()}`);
  }

  protected setMinute(value: unknown): void {
    this.picked.set(`${this.hour()}:${String(value)}`);
  }

  protected confirm(): void {
    void this.modals.dismiss(this.picked(), SHEET_ROLES.confirm);
  }

  protected remove(): void {
    void this.modals.dismiss(null, SHEET_ROLES.remove);
  }
}
