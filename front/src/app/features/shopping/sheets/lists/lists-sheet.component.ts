import { ChangeDetectionStrategy, Component, ElementRef, inject, input, signal } from '@angular/core';
import { IonIcon, IonSpinner, ModalController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { checkmarkOutline, trashOutline } from 'ionicons/icons';

import { SheetHeaderComponent } from '@core/components/sheet-header/sheet-header.component';
import { SHEET_ROLES } from '@core/constants/sheet.constants';
import { AlertService } from '@core/services/alert.service';
import { SheetService } from '@core/services/sheet.service';
import { ShoppingList } from '../../model/shopping-list.model';
import { ShoppingListService } from '../../services/shopping-list.service';

// Renvoie la liste choisie, à modifier (rôle `edit`) ou supprimée (`remove`) ; rôle `create` pour en créer une
@Component({
  selector: 'app-lists-sheet',
  templateUrl: 'lists-sheet.component.html',
  imports: [IonIcon, IonSpinner, SheetHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListsSheetComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly modals = inject(ModalController);
  private readonly sheets = inject(SheetService);
  private readonly service = inject(ShoppingListService);
  private readonly alerts = inject(AlertService);

  readonly lists = input.required<ShoppingList[]>();
  readonly currentId = input.required<string>();
  // Appelée si la suppression se termine une fois la feuille refermée
  readonly savedLate = input<() => void>();
  protected readonly deletingId = signal<string | undefined>(undefined);

  constructor() {
    addIcons({ checkmarkOutline, pencil: 'assets/icon/pencil.svg', trashOutline });
  }

  protected choose(list: ShoppingList): void {
    void this.modals.dismiss(list, SHEET_ROLES.confirm);
  }

  protected edit(list: ShoppingList): void {
    void this.modals.dismiss(list, SHEET_ROLES.edit);
  }

  protected async delete(list: ShoppingList): Promise<void> {
    if (this.deletingId()) return;
    const confirmed = await this.alerts.confirm(`Supprimer « ${list.name} »\u00a0?`, 'Ses articles seront supprimés aussi. Cette action est définitive.', {
      text: 'Supprimer',
      role: 'destructive',
    });
    if (!confirmed) return;
    this.deletingId.set(list.id);
    try {
      await this.service.delete(list.id);
      if (!(await this.sheets.close(this.host, list, SHEET_ROLES.remove))) this.savedLate()?.();
    } finally {
      this.deletingId.set(undefined);
    }
  }

  protected create(): void {
    void this.modals.dismiss(null, SHEET_ROLES.create);
  }
}
