import { ChangeDetectionStrategy, Component, computed, inject, input, untracked, viewChild } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { AlertController, ModalController } from '@ionic/angular';

import { SheetHeaderComponent } from '../../../../core/components/sheet-header/sheet-header.component';
import { TaskFormComponent } from '../../components/task-form/task-form.component';
import { Task } from '../../model/task.model';
import { CategoryStore } from '../../state/category.store';
import { TaskStore } from '../../state/task.store';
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
  private readonly store = inject(TaskStore);
  private readonly categoryStore = inject(CategoryStore);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly task = input<Task>();

  // untracked : changer la catégorie par défaut depuis le formulaire ne doit pas effacer la saisie
  protected readonly form = computed(() => {
    const task = this.task();
    return untracked(() =>
      createTaskForm(
        this.fb,
        task ?? { date: this.store.selectedDay(), categoryId: this.categoryStore.defaultCategory()?.id },
      ),
    );
  });
  protected readonly heading = computed(() => (this.task() ? 'Modifier la tâche' : 'Nouvelle tâche'));
  protected readonly submitLabel = computed(() => (this.task() ? 'Enregistrer' : 'Créer la tâche'));

  private readonly fields = viewChild(TaskFormComponent);
  protected readonly accent = computed(() => this.fields()?.accent() ?? '');

  protected async save(): Promise<void> {
    const form = this.form();
    if (form.invalid) return;
    const task = this.task();
    if (task) await this.store.updateTask(task.id, toTaskInput(form));
    else await this.store.createTask(toTaskInput(form));
    await this.modals.dismiss();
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
    await this.store.deleteTask(this.task()!.id);
    await this.modals.dismiss();
  }
}
