import { ChangeDetectionStrategy, Component, computed, inject, viewChild } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ModalController } from '@ionic/angular';

import { SheetHeaderComponent } from '../../../../core/components/sheet-header/sheet-header.component';
import { TaskFormComponent } from '../../components/task-form/task-form.component';
import { CategoryStore } from '../../state/category.store';
import { TaskStore } from '../../state/task.store';
import { createTaskForm, toTaskInput } from '../../utils/task-form.utils';

@Component({
  selector: 'app-new-task-sheet',
  templateUrl: 'new-task-sheet.component.html',
  imports: [ReactiveFormsModule, SheetHeaderComponent, TaskFormComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NewTaskSheetComponent {
  private readonly modals = inject(ModalController);
  private readonly store = inject(TaskStore);

  protected readonly form = createTaskForm(inject(NonNullableFormBuilder), {
    date: this.store.selectedDay(),
    categoryId: inject(CategoryStore).defaultCategory()?.id,
  });

  private readonly fields = viewChild(TaskFormComponent);
  protected readonly accent = computed(() => this.fields()?.accent() ?? '');

  protected async create(): Promise<void> {
    if (this.form.invalid) return;
    await this.store.createTask(toTaskInput(this.form));
    await this.modals.dismiss();
  }
}
