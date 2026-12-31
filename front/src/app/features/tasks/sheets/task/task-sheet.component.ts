import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input, signal, viewChild } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { IonSpinner } from '@ionic/angular';

import { SHEET_ROLES } from '@core/constants/sheet.constants';
import { SheetHeaderComponent } from '@core/components/sheet-header/sheet-header.component';
import { AlertService } from '@core/services/alert.service';
import { SheetService } from '@core/services/sheet.service';
import { TaskFormComponent } from '../../components/task-form/task-form.component';
import { Category, Task } from '../../model/task.model';
import { TaskService } from '../../services/task.service';
import { createTaskForm, toTaskInput } from '../../utils/task-form.utils';

// Création, ou modification si `task` est fournie
@Component({
  selector: 'app-task-sheet',
  templateUrl: 'task-sheet.component.html',
  imports: [IonSpinner, ReactiveFormsModule, SheetHeaderComponent, TaskFormComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskSheetComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly sheets = inject(SheetService);
  private readonly alerts = inject(AlertService);
  private readonly tasks = inject(TaskService);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly task = input<Task>();
  // Jour d'une nouvelle tâche
  readonly day = input.required<string>();
  readonly categories = input.required<Category[]>();
  // Appelée si l'enregistrement se termine une fois la feuille refermée
  readonly savedLate = input<() => void>();
  protected readonly pending = signal<'save' | 'delete' | undefined>(undefined);

  protected readonly form = computed(() =>
    createTaskForm(
      this.fb,
      this.task() ?? { date: this.day(), categoryId: this.categories().find(({ isDefault }) => isDefault)?.id },
    ),
  );
  protected readonly heading = computed(() => (this.task() ? 'Modifier la tâche' : 'Nouvelle tâche'));
  protected readonly submitLabel = computed(() => (this.task() ? 'Enregistrer' : 'Créer la tâche'));

  private readonly fields = viewChild(TaskFormComponent);
  protected readonly accent = computed(() => this.fields()?.accent() ?? '');

  protected async save(): Promise<void> {
    const form = this.form();
    if (form.invalid || this.pending()) return;
    const task = this.task();
    this.pending.set('save');
    try {
      if (task) await this.tasks.update(task.id, toTaskInput(form));
      else await this.tasks.create(toTaskInput(form));
      await this.close(SHEET_ROLES.confirm);
    } finally {
      this.pending.set(undefined);
    }
  }

  protected async delete(): Promise<void> {
    if (this.pending()) return;
    const confirmed = await this.alerts.confirm('Supprimer la tâche ?', 'Cette action est définitive.', {
      text: 'Supprimer',
      role: 'destructive',
    });
    if (!confirmed) return;
    this.pending.set('delete');
    try {
      await this.tasks.delete(this.task()!.id);
      await this.close(SHEET_ROLES.remove);
    } finally {
      this.pending.set(undefined);
    }
  }

  private async close(role: string): Promise<void> {
    if (!(await this.sheets.close(this.host, null, role))) this.savedLate()?.();
  }
}
