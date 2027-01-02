import { ChangeDetectionStrategy, Component, ElementRef, booleanAttribute, computed, inject, input, output, resource, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { IonIcon, IonSpinner } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, closeOutline, searchOutline } from 'ionicons/icons';

import { LoadErrorComponent } from '@core/components/load-error/load-error.component';
import { SHEET_ROLES } from '@core/constants/sheet.constants';
import { SheetService } from '@core/services/sheet.service';
import { Product, ProductCategory } from '../../model/product.model';
import { ShoppingItem } from '../../model/shopping-item.model';
import { ProductService } from '../../services/product.service';
import { ShoppingItemService } from '../../services/shopping-item.service';
import { ItemSheetComponent } from '../../sheets/item/item-sheet.component';
import { searchProducts } from '../../utils/product-search.utils';
import { groupByCategory, parseItem } from '../../utils/shopping-item.utils';
import { CategoryBadgeComponent } from '../category-badge/category-badge.component';
import { ShoppingItemComponent } from '../shopping-item/shopping-item.component';

// Articles d'une liste : ajout avec suggestions, modification, suppression.
// Contenu projeté : `listHeader` au-dessus du champ, le reste quand la liste est vide
@Component({
  selector: 'app-item-list',
  templateUrl: 'item-list.component.html',
  imports: [CategoryBadgeComponent, IonIcon, IonSpinner, LoadErrorComponent, ReactiveFormsModule, ShoppingItemComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-h-full flex-col px-screen pb-safe-6' },
})
export class ItemListComponent {
  // Absent tant que la liste n'est pas chargée
  readonly listId = input.required<string | undefined>();
  readonly listLoading = input.required<boolean>();
  readonly listFailed = input.required<boolean>();
  readonly placeholder = input('Ajouter un article');
  // Articles par défaut du compte : rien à cocher, et pas d'interrupteur « Article par défaut »
  readonly isDefaultList = input(false, { transform: booleanAttribute });
  readonly retry = output();

  private readonly itemService = inject(ShoppingItemService);
  private readonly productService = inject(ProductService);
  private readonly sheets = inject(SheetService);

  // Lire la valeur d'une resource en erreur lève une exception, d'où `hasValue`
  private readonly savedItems = resource({
    params: () => this.listId(),
    loader: ({ params: listId }) => this.itemService.list(listId),
    defaultValue: [] as ShoppingItem[],
  });
  private readonly savedProducts = resource({ loader: () => this.productService.list(), defaultValue: [] as Product[] });

  readonly items = computed(() => (this.savedItems.hasValue() ? this.savedItems.value() : []));
  private readonly products = computed(() => (this.savedProducts.hasValue() ? this.savedProducts.value() : []));
  // Nombre d'articles en cours d'ajout
  private readonly adding = signal(0);
  protected readonly loading = computed(() => this.listLoading() || this.savedItems.isLoading() || this.adding() > 0);
  // Chargement pendant que la liste ou les suggestions restent affichées
  readonly refreshing = computed(() =>
    this.searching() ? this.loading() || this.savedProducts.isLoading() : this.loading() && this.items().length > 0,
  );
  protected readonly loadFailed = computed(() => this.listFailed() || !!this.savedItems.error());
  readonly toBuy = computed(() => this.items().filter(({ checked }) => !checked));
  protected readonly groups = computed(() => groupByCategory(this.toBuy()));
  protected readonly inBasket = computed(() => this.items().filter(({ checked }) => checked));

  protected readonly form = inject(NonNullableFormBuilder).group({ name: '' });
  readonly reloadItems = () => {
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
    addIcons({ add, closeOutline, searchOutline });
  }

  protected reload(): void {
    this.retry.emit();
    this.reloadItems();
  }

  protected submit(): void {
    if (this.searching()) void this.add(this.typed().name);
  }

  protected async add(name: string): Promise<void> {
    const listId = this.listId();
    if (!listId) return;
    const item = { ...this.typed(), name };
    this.form.reset();
    this.focusField();
    this.adding.update((count) => count + 1);
    try {
      await this.itemService.create(listId, item);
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

  protected async openItem(item: ShoppingItem): Promise<void> {
    const { role } = await this.sheets.open(ItemSheetComponent, { item, inDefaultList: this.isDefaultList(), savedLate: this.reloadItems });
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
