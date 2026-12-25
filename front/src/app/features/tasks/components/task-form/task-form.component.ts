import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { ActionSheetController, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, calendarOutline, chevronForwardOutline, flagOutline, timeOutline } from 'ionicons/icons';
import { startWith, switchMap } from 'rxjs';

import { SHEET_ROLES } from '../../../../core/constants/sheet.constants';
import { SheetService } from '../../../../core/services/sheet.service';
import { parseIsoDate } from '../../../../core/utils/date.utils';
import { CATEGORY_COLOR_CLASSES } from '../../constants/category-colors.constants';
import { PRIORITIES } from '../../constants/priorities.constants';
import { Priority } from '../../model/task.model';
import { CategorySheetComponent } from '../../sheets/category/category-sheet.component';
import { DayPickerSheetComponent } from '../../sheets/day-picker/day-picker-sheet.component';
import { TimeSheetComponent } from '../../sheets/time/time-sheet.component';
import { CategoryStore } from '../../state/category.store';
import { TaskForm } from '../../utils/task-form.utils';

// Champs d'une tâche, affichés par la feuille de création et de modification
@Component({
  selector: 'app-task-form',
  templateUrl: 'task-form.component.html',
  imports: [DatePipe, IonIcon, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
})
export class TaskFormComponent {
  readonly form = input.required<TaskForm>();

  private readonly sheets = inject(SheetService);
  private readonly categoryStore = inject(CategoryStore);
  private readonly actionSheets = inject(ActionSheetController);

  private readonly value = toSignal(
    toObservable(this.form).pipe(switchMap((form) => form.valueChanges.pipe(startWith(form.getRawValue())))),
  );

  protected readonly displayDate = computed(() => parseIsoDate(this.value()?.date ?? this.form().controls.date.value));
  protected readonly startTime = computed(() => this.value()?.startTime);
  protected readonly descriptionLength = computed(() => this.value()?.description?.length ?? 0);
  protected readonly categories = computed(() =>
    this.categoryStore.categories().map((category) => {
      const colors = CATEGORY_COLOR_CLASSES[category.color];
      const selected = category.id === this.value()?.categoryId;
      return { ...category, selected, classes: selected ? `${colors.accent} border-primary bg-primary text-on-primary` : `${colors.bg} ${colors.fg} border-transparent` };
    }),
  );
  // Classe de la catégorie choisie, posée par la feuille qui contient le formulaire
  readonly accent = computed(() => {
    const id = this.value()?.categoryId;
    return id ? CATEGORY_COLOR_CLASSES[this.categoryStore.categoryById(id).color].accent : '';
  });
  protected readonly priority = computed(() => PRIORITIES[this.value()?.priority ?? 'medium']);

  constructor() {
    addIcons({ add, calendarOutline, chevronForwardOutline, flagOutline, timeOutline });
  }

  protected async openDate(): Promise<void> {
    const { data, role } = await this.sheets.open<string>(DayPickerSheetComponent, {
      day: this.form().controls.date.value,
      fromForm: true,
    });
    if (role === SHEET_ROLES.confirm && data) this.form().controls.date.setValue(data);
  }

  protected async openTime(): Promise<void> {
    const { data, role } = await this.sheets.open<string>(TimeSheetComponent, {
      startTime: this.form().controls.startTime.value,
    });
    if (role === SHEET_ROLES.confirm && data) {
      this.form().controls.startTime.setValue(data);
    } else if (role === SHEET_ROLES.remove) {
      this.clearTime();
    }
  }

  protected clearTime(): void {
    this.form().controls.startTime.setValue(null);
  }

  protected selectCategory(categoryId: string): void {
    this.form().controls.categoryId.setValue(categoryId);
  }

  // La catégorie créée est sélectionnée
  protected async openNewCategory(): Promise<void> {
    const { data, role } = await this.sheets.open<string>(CategorySheetComponent);
    if (role === SHEET_ROLES.confirm && data) this.selectCategory(data);
  }

  protected async openPriority(): Promise<void> {
    const { priority } = this.form().controls;
    const sheet = await this.actionSheets.create({
      header: 'Priorité',
      buttons: (Object.keys(PRIORITIES) as Priority[]).map((data) => ({
        text: PRIORITIES[data].name,
        role: data === priority.value ? 'selected' : undefined,
        data,
      })),
    });
    await sheet.present();
    const { data } = await sheet.onDidDismiss<Priority>();
    if (data) priority.setValue(data);
  }
}
