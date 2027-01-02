import { ChangeDetectionStrategy, Component, ElementRef, OnInit, computed, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonSpinner, IonToggle } from '@ionic/angular';

import { SheetHeaderComponent } from '@core/components/sheet-header/sheet-header.component';
import { SHEET_ROLES } from '@core/constants/sheet.constants';
import { SheetService } from '@core/services/sheet.service';
import { ShoppingList } from '../../model/shopping-list.model';
import { ShoppingListService } from '../../services/shopping-list.service';

// Création, ou modification si `list` est fournie ; renvoie la liste à la fermeture
@Component({
  selector: 'app-list-sheet',
  templateUrl: 'list-sheet.component.html',
  imports: [IonSpinner, IonToggle, ReactiveFormsModule, SheetHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListSheetComponent implements OnInit {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly sheets = inject(SheetService);
  private readonly service = inject(ShoppingListService);

  readonly list = input<ShoppingList>();
  // Appelée si l'enregistrement se termine une fois la feuille refermée
  readonly savedLate = input<() => void>();
  protected readonly saving = signal(false);

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(30)]],
    withDefaults: true,
  });

  protected readonly heading = computed(() => (this.list() ? 'Modifier la liste' : 'Nouvelle liste'));
  protected readonly submitLabel = computed(() => (this.list() ? 'Enregistrer' : 'Créer la liste'));

  // Les entrées d'une feuille ne sont connues qu'ici, pas à la construction
  ngOnInit(): void {
    this.form.patchValue({ name: this.list()?.name ?? '' });
  }

  protected async save(): Promise<void> {
    if (this.form.invalid || this.saving()) return;
    const { name: typedName, withDefaults } = this.form.getRawValue();
    const name = typedName.trim();
    const editing = this.list();
    this.saving.set(true);
    try {
      if (editing) await this.service.rename(editing.id, name);
      const list = editing ? { ...editing, name } : await this.service.create(name, withDefaults);
      if (!(await this.sheets.close(this.host, list, SHEET_ROLES.confirm))) this.savedLate()?.();
    } finally {
      this.saving.set(false);
    }
  }
}
