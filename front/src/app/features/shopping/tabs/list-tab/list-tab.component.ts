import { I18nPluralPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, output, resource, viewChild } from '@angular/core';
import { IonIcon, IonSpinner } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { albumsOutline } from 'ionicons/icons';

import { SHEET_ROLES } from '@core/constants/sheet.constants';
import { SheetService } from '@core/services/sheet.service';
import { ItemListComponent } from '../../components/item-list/item-list.component';
import { ShoppingList } from '../../model/shopping-list.model';
import { ShoppingListService } from '../../services/shopping-list.service';
import { ListSheetComponent } from '../../sheets/list/list-sheet.component';
import { ListsSheetComponent } from '../../sheets/lists/lists-sheet.component';

@Component({
  selector: 'app-list-tab',
  templateUrl: 'list-tab.component.html',
  imports: [I18nPluralPipe, IonIcon, IonSpinner, ItemListComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Sans boîte à lui : `item-list` prend toute la hauteur de l'onglet
  host: { class: 'contents' },
})
export class ListTabComponent {
  readonly showRecipes = output();

  private readonly listService = inject(ShoppingListService);
  private readonly sheets = inject(SheetService);
  private readonly itemList = viewChild.required(ItemListComponent);

  // Lire la valeur d'une resource en erreur lève une exception, d'où `hasValue`
  private readonly savedLists = resource({ loader: () => this.listService.list(), defaultValue: [] as ShoppingList[] });
  private readonly lists = computed(() => (this.savedLists.hasValue() ? this.savedLists.value() : []));
  // La dernière ouverte sur l'appareil, sinon la première
  protected readonly list = computed(() => this.lists().find(({ id }) => id === this.listService.currentId()) ?? this.lists().at(0));
  protected readonly placeholder = computed(() => (this.lists().length > 1 ? `Ajouter à ${this.list()?.name}` : 'Ajouter un article'));

  protected readonly listsLoading = this.savedLists.isLoading;
  protected readonly listsFailed = computed(() => !!this.savedLists.error());
  protected readonly reloadLists = () => this.savedLists.reload();

  constructor() {
    addIcons({ albumsOutline });
  }

  reloadItems(): void {
    this.itemList().reloadItems();
  }

  protected async openLists(): Promise<void> {
    const { data, role } = await this.sheets.open<ShoppingList>(ListsSheetComponent, {
      lists: this.lists(),
      currentId: this.list()?.id,
      savedLate: this.reloadLists,
    });
    if (role === SHEET_ROLES.create) await this.createList();
    else if (role === SHEET_ROLES.edit) await this.editList(data!);
    else if (role === SHEET_ROLES.remove) await this.showLists(this.lists().filter(({ id }) => id !== data!.id));
    else if (data) this.listService.open(data.id);
  }

  private async createList(): Promise<void> {
    const list = await this.sheets.pick<ShoppingList>(ListSheetComponent, { savedLate: this.reloadLists });
    if (!list) return;
    this.savedLists.update((lists) => [...lists, list]);
    this.listService.open(list.id);
  }

  private async editList(list: ShoppingList): Promise<void> {
    const edited = await this.sheets.pick<ShoppingList>(ListSheetComponent, { list, savedLate: this.reloadLists });
    if (edited) await this.showLists(this.lists().map((other) => (other.id === edited.id ? edited : other)));
  }

  // « Mes listes » se rouvre pour montrer le changement
  private async showLists(lists: ShoppingList[]): Promise<void> {
    this.savedLists.set(lists);
    await this.openLists();
  }
}
