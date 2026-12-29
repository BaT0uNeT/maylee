import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { IonIcon, ModalController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { checkmarkOutline, pencilOutline, trashOutline } from 'ionicons/icons';

import { SheetHeaderComponent } from '@core/components/sheet-header/sheet-header.component';
import { SHEET_ROLES } from '@core/constants/sheet.constants';
import { AlertService } from '@core/services/alert.service';
import { ShoppingList } from '../../model/shopping-list.model';
import { ShoppingListService } from '../../services/shopping-list.service';

// Renvoie la liste choisie, à modifier (rôle `edit`) ou supprimée (`remove`) ; rôle `create` pour en créer une
@Component({
  selector: 'app-lists-sheet',
  templateUrl: 'lists-sheet.component.html',
  imports: [IonIcon, SheetHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListsSheetComponent {
  private readonly modals = inject(ModalController);
  private readonly service = inject(ShoppingListService);
  private readonly alerts = inject(AlertService);

  readonly lists = input.required<ShoppingList[]>();
  readonly currentId = input.required<string>();

  constructor() {
    addIcons({ checkmarkOutline, pencilOutline, trashOutline });
  }

  protected choose(list: ShoppingList): void {
    void this.modals.dismiss(list, SHEET_ROLES.confirm);
  }

  protected edit(list: ShoppingList): void {
    void this.modals.dismiss(list, SHEET_ROLES.edit);
  }

  protected async delete(list: ShoppingList): Promise<void> {
    const confirmed = await this.alerts.confirm(`Supprimer « ${list.name} »\u00a0?`, 'Ses articles seront supprimés aussi. Cette action est définitive.', {
      text: 'Supprimer',
      role: 'destructive',
    });
    if (!confirmed) return;
    await this.service.delete(list.id);
    await this.modals.dismiss(list, SHEET_ROLES.remove);
  }

  protected create(): void {
    void this.modals.dismiss(null, SHEET_ROLES.create);
  }
}
