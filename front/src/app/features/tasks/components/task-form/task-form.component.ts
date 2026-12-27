import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, calendarOutline, flagOutline, timeOutline } from 'ionicons/icons';
import { startWith, switchMap } from 'rxjs';

import { SHEET_ROLES } from '@core/constants/sheet.constants';
import { SheetService } from '@core/services/sheet.service';
import { parseIsoDate } from '@core/utils/date.utils';
import { CATEGORY_COLOR_CLASSES } from '@core/constants/category-colors.constants';
import { PRIORITIES } from '../../constants/priorities.constants';
import { Category, Priority } from '../../model/task.model';
import { CategorySheetComponent } from '../../sheets/category/category-sheet.component';
import { DayPickerSheetComponent } from '../../sheets/day-picker/day-picker-sheet.component';
import { TimeSheetComponent } from '../../sheets/time/time-sheet.component';
import { TaskForm } from '../../utils/task-form.utils';
import { FieldRowComponent } from '../field-row/field-row.component';

// Champs d'une tâche, affichés par la feuille de création et de modification
@Component({
  selector: 'app-task-form',
  templateUrl: 'task-form.component.html',
  imports: [DatePipe, FieldRowComponent, IonIcon, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
})
export class TaskFormComponent {
  readonly form = input.required<TaskForm>();
  readonly categories = input.required<Category[]>();

  private readonly sheets = inject(SheetService);
  // Complétées par les catégories créées depuis le formulaire
  private readonly allCategories = linkedSignal(() => this.categories());

  private readonly value = toSignal(
    toObservable(this.form).pipe(switchMap((form) => form.valueChanges.pipe(startWith(form.getRawValue())))),
  );

  protected readonly displayDate = computed(() => parseIsoDate(this.value()?.date ?? this.form().controls.date.value));
  protected readonly startTime = computed(() => this.value()?.startTime);
  protected readonly descriptionLength = computed(() => this.value()?.description?.length ?? 0);
  protected readonly chips = computed(() =>
    this.allCategories().map((category) => {
      const colors = CATEGORY_COLOR_CLASSES[category.color];
      const selected = category.id === this.value()?.categoryId;
      return { ...category, selected, classes: selected ? `${colors.accent} border-primary bg-primary text-on-primary` : `${colors.bg} ${colors.fg} border-transparent` };
    }),
  );
  // Classe de la catégorie choisie, posée par la feuille qui contient le formulaire
  readonly accent = computed(() => {
    // La feuille lit cette valeur avant que `categories` soit fournie : rien à chercher tant qu'il n'y a pas d'id
    const categoryId = this.value()?.categoryId;
    const category = categoryId && this.allCategories().find(({ id }) => id === categoryId);
    return category ? CATEGORY_COLOR_CLASSES[category.color].accent : '';
  });
  protected readonly priority = computed(() => PRIORITIES[this.value()?.priority ?? 'medium']);

  constructor() {
    addIcons({ add, calendarOutline, flagOutline, timeOutline });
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
    const { data, role } = await this.sheets.open<Category>(CategorySheetComponent, { categories: this.allCategories() });
    if (role !== SHEET_ROLES.confirm || !data) return;
    this.allCategories.update((categories) => [...categories, data]);
    this.selectCategory(data.id);
  }

  protected async openPriority(): Promise<void> {
    const { priority } = this.form().controls;
    const options = (Object.keys(PRIORITIES) as Priority[]).map((value) => ({ name: PRIORITIES[value].name, value }));
    const choice = await this.sheets.choose('Priorité', options, priority.value);
    if (choice) priority.setValue(choice);
  }
}
