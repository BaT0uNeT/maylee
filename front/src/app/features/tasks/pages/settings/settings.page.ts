import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import {
  ActionSheetController,
  AlertController,
  IonContent,
  IonIcon,
  IonToggle,
  NavController,
  ToggleCustomEvent,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  chevronBackOutline,
  chevronDownOutline,
  chevronForwardOutline,
  notificationsOutline,
  timeOutline,
  todayOutline,
} from 'ionicons/icons';

import { SHEET_ROLES } from '../../../../core/constants/sheet.constants';
import { SheetService } from '../../../../core/services/sheet.service';
import { CategoryListComponent } from '../../components/category-list/category-list.component';
import { REMINDER_DELAYS } from '../../constants/reminder.constants';
import { ReminderService } from '../../services/reminder.service';
import { TimeSheetComponent } from '../../sheets/time/time-sheet.component';

@Component({
  selector: 'app-settings',
  templateUrl: 'settings.page.html',
  styleUrl: 'settings.page.scss',
  imports: [CategoryListComponent, IonContent, IonIcon, IonToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsPage {
  private readonly reminders = inject(ReminderService);
  private readonly nav = inject(NavController);
  private readonly sheets = inject(SheetService);
  private readonly actionSheets = inject(ActionSheetController);
  private readonly alerts = inject(AlertController);

  protected readonly settings = this.reminders.settings;
  protected readonly delayName = computed(
    () => REMINDER_DELAYS.find(({ minutes }) => minutes === this.settings().minutesBefore)?.name,
  );

  constructor() {
    addIcons({ chevronBackOutline, chevronDownOutline, chevronForwardOutline, notificationsOutline, timeOutline, todayOutline });
  }

  protected back(): void {
    void this.nav.navigateBack('/tasks/day');
  }

  // Sans l'autorisation d'Android, l'interrupteur revient à l'arrêt
  protected async toggleReminders({ target, detail }: ToggleCustomEvent): Promise<void> {
    if (!detail.checked || (await this.reminders.requestPermission())) {
      this.reminders.updateSettings({ enabled: detail.checked });
      return;
    }
    target.checked = false;
    const alert = await this.alerts.create({
      header: 'Notifications bloquées',
      message: 'Pour recevoir des rappels, autorise les notifications de Maylee dans les réglages du téléphone.',
      buttons: ['OK'],
    });
    await alert.present();
  }

  protected async openDelay(): Promise<void> {
    const sheet = await this.actionSheets.create({
      header: 'Tâches avec horaire',
      buttons: REMINDER_DELAYS.map(({ minutes, name }) => ({
        text: name,
        role: minutes === this.settings().minutesBefore ? 'selected' : undefined,
        data: minutes,
      })),
    });
    await sheet.present();
    const { data } = await sheet.onDidDismiss<number>();
    if (data !== undefined) this.reminders.updateSettings({ minutesBefore: data });
  }

  protected async openUntimedAt(): Promise<void> {
    const { data, role } = await this.sheets.open<string>(TimeSheetComponent, {
      heading: 'Tâches sans horaire',
      startTime: this.settings().untimedAt,
      removable: false,
    });
    if (role === SHEET_ROLES.confirm && data) this.reminders.updateSettings({ untimedAt: data });
  }
}
