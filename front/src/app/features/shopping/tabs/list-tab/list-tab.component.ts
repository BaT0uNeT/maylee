import { I18nPluralPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, output, resource, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { IonIcon, IonSpinner } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, albumsOutline, closeOutline, searchOutline } from 'ionicons/icons';

import { LoadErrorComponent } from '@core/components/load-error/load-error.component';
import { SHEET_ROLES } from '@core/constants/sheet.constants';
import { SheetService } from '@core/services/sheet.service';
import { CategoryBadgeComponent } from '../../components/category-badge/category-badge.component';
import { ShoppingItemComponent } from '../../components/shopping-item/shopping-item.component';
import { Product, ProductCategory } from '../../model/product.model';
import { ShoppingItem } from '../../model/shopping-item.model';
import { ShoppingList } from '../../model/shopping-list.model';
import { ProductService } from '../../services/product.service';
import { ShoppingItemService } from '../../services/shopping-item.service';
import { ShoppingListService } from '../../services/shopping-list.service';
import { ItemSheetComponent } from '../../sheets/item/item-sheet.component';
import { ListSheetComponent } from '../../sheets/list/list-sheet.component';
import { ListsSheetComponent } from '../../sheets/lists/lists-sheet.component';
import { searchProducts } from '../../utils/product-search.utils';
import { groupByCategory, parseItem } from '../../utils/shopping-item.utils';

@Component({
  selector: 'app-list-tab',
  templateUrl: 'list-tab.component.html',
  imports: [CategoryBadgeComponent, I18nPluralPipe, IonIcon, IonSpinner, LoadErrorComponent, ReactiveFormsModule, ShoppingItemComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-h-full flex-col px-screen pb-safe-6' },
})
export class ListTabComponent {
  readonly showRecipes = output();

  private readonly listService = inject(ShoppingListService);
  private readonly itemService = inject(ShoppingItemService);
  private readonly productService = inject(ProductService);
  private readonly sheets = inject(SheetService);

  // Lire la valeur d'une resource en erreur lève une exception, d'où `hasValue`
  private readonly savedLists = resource({ loader: () => this.listService.list(), defaultValue: [] as ShoppingList[] });
  private readonly lists = computed(() => (this.savedLists.hasValue() ? this.savedLists.value() : []));
  // La dernière ouverte sur l'appareil, sinon la première
  protected readonly list = computed(() => this.lists().find(({ id }) => id === this.listService.currentId()) ?? this.lists().at(0));
  protected readonly placeholder = computed(() => (this.lists().length > 1 ? `Ajouter à ${this.list()?.name}` : 'Ajouter un article'));

  private readonly savedItems = resource({
    params: () => this.list()?.id,
    loader: ({ params: listId }) => this.itemService.list(listId),
    defaultValue: [] as ShoppingItem[],
  });
  private readonly savedProducts = resource({ loader: () => this.productService.list(), defaultValue: [] as Product[] });

  protected readonly items = computed(() => (this.savedItems.hasValue() ? this.savedItems.value() : []));
  private readonly products = computed(() => (this.savedProducts.hasValue() ? this.savedProducts.value() : []));
  // Nombre d'articles en cours d'ajout
  private readonly adding = signal(0);
  protected readonly loading = computed(() => this.savedLists.isLoading() || this.savedItems.isLoading() || this.adding() > 0);
  // Chargement pendant que la liste ou les suggestions restent affichées
  protected readonly refreshing = computed(() =>
    this.searching() ? this.loading() || this.savedProducts.isLoading() : this.loading() && this.items().length > 0,
  );
  protected readonly loadFailed = computed(() => !!this.savedLists.error() || !!this.savedItems.error());
  protected readonly toBuy = computed(() => this.items().filter(({ checked }) => !checked));
  protected readonly groups = computed(() => groupByCategory(this.toBuy()));
  protected readonly inBasket = computed(() => this.items().filter(({ checked }) => checked));

  protected readonly form = inject(NonNullableFormBuilder).group({ name: '' });
  private readonly reloadLists = () => this.savedLists.reload();
  private readonly reloadItems = () => {
    this.savedItems.reload();
    this.savedProducts.reload();
  };
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');
  private readonly name = toSignal(this.form.controls.name.valueChanges, { initialValue: '' });
  protected readonly text = computed(() => this.name().trim());
  protected readonly searching = computed(() => !!this.text());
  private readonly typed = computed(() => parseItem(this.text()));
  // Le nom saisi, sans catégorie, puis les produits trouvés
  protected readonly choices = computed((): { name: string; category?: ProductCategory }[] => {
    const { name } = this.typed();
    return [{ name }, ...searchProducts(this.products(), name)];
  });

  constructor() {
    addIcons({ add, albumsOutline, closeOutline, searchOutline });
  }

  protected submit(): void {
    if (this.searching()) void this.add(this.typed().name);
  }

  protected async add(name: string): Promise<void> {
    const list = this.list();
    if (!list) return;
    const item = { ...this.typed(), name };
    this.form.reset();
    this.focusField();
    this.adding.update((count) => count + 1);
    try {
      await this.itemService.create(list.id, item);
      this.reloadItems();
    } catch {
      // Déjà signalé par un toast
    } finally {
      this.adding.update((count) => count - 1);
    }
  }

  // Les premières suggestions restent visibles même si la liste avait défilé
  protected scrollToTop(): void {
    this.host.scrollIntoView();
  }

  protected toggleSearch(): void {
    if (this.searching()) {
      this.form.reset();
    } else {
      this.focusField();
    }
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

  protected reload(): void {
    this.reloadLists();
    this.reloadItems();
  }

  protected async openItem(item: ShoppingItem): Promise<void> {
    const { role } = await this.sheets.open(ItemSheetComponent, { item, savedLate: this.reloadItems });
    if (role === SHEET_ROLES.remove) await this.removeItem(item);
    // Tout est rechargé : une catégorie vaut pour tous les articles du même produit
    else if (role === SHEET_ROLES.confirm) this.reloadItems();
  }

  // Changement immédiat à l'écran, annulé si l'enregistrement échoue
  protected async toggleItem({ id, checked }: ShoppingItem): Promise<void> {
    this.showChecked(id, !checked);
    try {
      await this.itemService.setChecked(id, !checked);
    } catch {
      this.showChecked(id, checked);
    }
  }

  // Retrait immédiat à l'écran, annulé si l'enregistrement échoue
  protected async removeItem({ id }: ShoppingItem): Promise<void> {
    const before = this.savedItems.value();
    this.savedItems.set(before.filter((item) => item.id !== id));
    try {
      await this.itemService.delete(id);
    } catch {
      this.savedItems.set(before);
    }
  }

  private showChecked(id: string, checked: boolean): void {
    this.savedItems.update((items) => items.map((item) => (item.id === id ? { ...item, checked } : item)));
  }

  private focusField(): void {
    this.field().nativeElement.focus();
  }
}
