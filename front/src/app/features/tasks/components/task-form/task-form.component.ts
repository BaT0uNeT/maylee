import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { AlertController, IonIcon, IonToggle } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, calendarOutline, closeOutline, notificationsOutline, timeOutline } from 'ionicons/icons';
import { startWith, switchMap } from 'rxjs';

import { SHEET_ROLES } from '../../../../core/constants/sheet.constants';
import { SheetService } from '../../../../core/services/sheet.service';
import { parseIsoDate, timeRangeLabel } from '../../../../core/utils/date.utils';
import { CATEGORY_COLOR_CLASSES } from '../../constants/category-colors.constants';
import { PRIORITIES } from '../../constants/priorities.constants';
import { Priority, TimeRange } from '../../model/task.model';
import { ReminderService } from '../../services/reminder.service';
import { CategorySheetComponent } from '../../sheets/category/category-sheet.component';
import { DayPickerSheetComponent } from '../../sheets/day-picker/day-picker-sheet.component';
import { TimeSheetComponent } from '../../sheets/time/time-sheet.component';
import { CategoryStore } from '../../state/category.store';
import { TaskForm } from '../../utils/task-form.utils';

// Champs d'une tâche, partagés par la feuille « Nouvelle tâche » et la page « Modifier »
@Component({
  selector: 'app-task-form',
  templateUrl: 'task-form.component.html',
  imports: [DatePipe, IonIcon, IonToggle, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
})
export class TaskFormComponent {
  readonly form = input.required<TaskForm>();

  private readonly sheets = inject(SheetService);
  private readonly categoryStore = inject(CategoryStore);
  private readonly reminders = inject(ReminderService);
  private readonly alerts = inject(AlertController);

  private readonly value = toSignal(
    toObservable(this.form).pipe(switchMap((form) => form.valueChanges.pipe(startWith(form.getRawValue())))),
  );

  protected readonly displayDate = computed(() => parseIsoDate(this.value()?.date ?? this.form().controls.date.value));
  protected readonly timeLabel = computed(() => timeRangeLabel(this.value()?.startTime, this.value()?.endTime));
  protected readonly descriptionLength = computed(() => this.value()?.description?.length ?? 0);
  protected readonly categories = computed(() =>
    this.categoryStore.categories().map((category) => {
      const colors = CATEGORY_COLOR_CLASSES[category.color];
      const selected = category.id === this.value()?.categoryId;
      return { ...category, selected, classes: selected ? `${colors.accent} border-primary bg-primary text-on-primary` : `${colors.bg} ${colors.fg} border-transparent` };
    }),
  );
  // Classe de la catégorie choisie, posée par la feuille et la page qui contiennent le formulaire
  readonly accent = computed(() => {
    const id = this.value()?.categoryId;
    return id ? CATEGORY_COLOR_CLASSES[this.categoryStore.categoryById(id).color].accent : '';
  });
  protected readonly priorities = computed(() =>
    (Object.keys(PRIORITIES) as Priority[]).map((priority) => ({
      priority,
      name: PRIORITIES[priority].name,
      selected: priority === this.value()?.priority,
    })),
  );

  constructor() {
    addIcons({ add, calendarOutline, closeOutline, notificationsOutline, timeOutline });
  }

  protected async openDate(): Promise<void> {
    const { data, role } = await this.sheets.open<string>(DayPickerSheetComponent, {
      day: this.form().controls.date.value,
      fromForm: true,
    });
    if (role === SHEET_ROLES.confirm && data) this.form().controls.date.setValue(data);
  }

  protected async openTime(): Promise<void> {
    const { startTime, endTime } = this.form().getRawValue();
    const { data, role } = await this.sheets.open<TimeRange>(TimeSheetComponent, { startTime, endTime });
    if (role === SHEET_ROLES.confirm && data) {
      this.form().patchValue(data);
    } else if (role === SHEET_ROLES.remove) {
      this.clearTime();
    }
  }

  protected clearTime(): void {
    this.form().patchValue({ startTime: null, endTime: null });
  }

  protected selectCategory(categoryId: string): void {
    this.form().controls.categoryId.setValue(categoryId);
  }

  // La catégorie créée est sélectionnée
  protected async openNewCategory(): Promise<void> {
    const { data, role } = await this.sheets.open<string>(CategorySheetComponent);
    if (role === SHEET_ROLES.confirm && data) this.selectCategory(data);
  }

  protected selectPriority(priority: Priority): void {
    this.form().controls.priority.setValue(priority);
  }

  // Sans l'autorisation d'Android, l'interrupteur revient à l'arrêt
  protected async onReminderChange(checked: boolean): Promise<void> {
    if (!checked || (await this.reminders.requestPermission())) return;
    this.form().controls.reminder.setValue(false);
    const alert = await this.alerts.create({
      header: 'Notifications bloquées',
      message: 'Pour recevoir des rappels, autorise les notifications de Maylee dans les réglages du téléphone.',
      buttons: ['OK'],
    });
    await alert.present();
  }
}
