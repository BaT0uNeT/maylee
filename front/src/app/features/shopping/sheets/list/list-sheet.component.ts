import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ModalController } from '@ionic/angular';

import { SheetHeaderComponent } from '@core/components/sheet-header/sheet-header.component';
import { SHEET_ROLES } from '@core/constants/sheet.constants';
import { ShoppingList } from '../../model/shopping-list.model';
import { ShoppingListService } from '../../services/shopping-list.service';

// Création, ou modification si `list` est fournie ; renvoie la liste à la fermeture
@Component({
  selector: 'app-list-sheet',
  templateUrl: 'list-sheet.component.html',
  imports: [ReactiveFormsModule, SheetHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListSheetComponent implements OnInit {
  private readonly modals = inject(ModalController);
  private readonly service = inject(ShoppingListService);

  readonly list = input<ShoppingList>();

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(30)]],
  });

  protected readonly heading = computed(() => (this.list() ? 'Modifier la liste' : 'Nouvelle liste'));
  protected readonly submitLabel = computed(() => (this.list() ? 'Enregistrer' : 'Créer la liste'));

  // Les entrées d'une feuille ne sont connues qu'ici, pas à la construction
  ngOnInit(): void {
    this.form.setValue({ name: this.list()?.name ?? '' });
  }

  protected async save(): Promise<void> {
    if (this.form.invalid) return;
    const name = this.form.getRawValue().name.trim();
    const editing = this.list();
    if (editing) await this.service.rename(editing.id, name);
    const list = editing ? { ...editing, name } : await this.service.create(name);
    await this.modals.dismiss(list, SHEET_ROLES.confirm);
  }
}
