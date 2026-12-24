import { ChangeDetectionStrategy, Component, computed, inject, input, resource, viewChild } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { AlertController, IonContent, IonIcon, NavController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { chevronBackOutline } from 'ionicons/icons';

import { TaskFormComponent } from '../../components/task-form/task-form.component';
import { TaskStore } from '../../state/task.store';
import { TaskForm, createTaskForm, toTaskInput } from '../../utils/task-form.utils';

@Component({
  selector: 'app-edit-task',
  templateUrl: 'edit-task.page.html',
  imports: [IonContent, IonIcon, ReactiveFormsModule, TaskFormComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditTaskPage {
  // Paramètre de route :id
  readonly id = input.required<string>();

  private readonly store = inject(TaskStore);
  private readonly nav = inject(NavController);
  private readonly alerts = inject(AlertController);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly task = resource({
    params: () => this.id(),
    loader: ({ params }) => this.store.getTask(params),
  });
  protected readonly form = computed(() => {
    const task = this.task.value();
    return task ? createTaskForm(this.fb, task) : undefined;
  });

  private readonly fields = viewChild(TaskFormComponent);
  protected readonly accent = computed(() => this.fields()?.accent() ?? '');

  constructor() {
    addIcons({ chevronBackOutline });
  }

  protected back(): void {
    void this.nav.navigateBack('/tasks/day');
  }

  protected async save(form: TaskForm): Promise<void> {
    if (form.invalid) return;
    await this.store.updateTask(this.id(), toTaskInput(form));
    this.back();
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
    await this.store.deleteTask(this.id());
    this.back();
  }
}
