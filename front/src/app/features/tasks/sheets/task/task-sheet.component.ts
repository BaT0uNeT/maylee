import { ChangeDetectionStrategy, Component, computed, inject, input, viewChild } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { AlertController, ModalController } from '@ionic/angular';

import { SHEET_ROLES } from '@core/constants/sheet.constants';
import { SheetHeaderComponent } from '@core/components/sheet-header/sheet-header.component';
import { TaskFormComponent } from '../../components/task-form/task-form.component';
import { Category, Task } from '../../model/task.model';
import { TaskService } from '../../services/task.service';
import { createTaskForm, toTaskInput } from '../../utils/task-form.utils';

// Création, ou modification si `task` est fournie
@Component({
  selector: 'app-task-sheet',
  templateUrl: 'task-sheet.component.html',
  imports: [ReactiveFormsModule, SheetHeaderComponent, TaskFormComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskSheetComponent {
  private readonly modals = inject(ModalController);
  private readonly alerts = inject(AlertController);
  private readonly tasks = inject(TaskService);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly task = input<Task>();
  // Jour d'une nouvelle tâche
  readonly day = input.required<string>();
  readonly categories = input.required<Category[]>();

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
    if (form.invalid) return;
    const task = this.task();
    if (task) await this.tasks.update(task.id, toTaskInput(form));
    else await this.tasks.create(toTaskInput(form));
    await this.modals.dismiss(null, SHEET_ROLES.confirm);
  }

  protected async delete(): Promise<void> {
    const alert = await this.alerts.create({
      header: 'Supprimer la tâche ?',
      message: 'Cette action est définitive.',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        { text: 'Supprimer', role: 'destructive' },
      ],
    });
    await alert.present();
    const { role } = await alert.onDidDismiss();
    if (role !== 'destructive') return;
    await this.tasks.delete(this.task()!.id);
    await this.modals.dismiss(null, SHEET_ROLES.remove);
  }
}
