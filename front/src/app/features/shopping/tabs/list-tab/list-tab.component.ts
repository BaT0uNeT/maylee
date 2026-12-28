import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, output, resource, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, closeOutline, searchOutline, trashOutline } from 'ionicons/icons';

import { ShoppingItemComponent } from '../../components/shopping-item/shopping-item.component';
import { ShoppingItem } from '../../model/shopping-item.model';
import { ProductService } from '../../services/product.service';
import { ShoppingItemService } from '../../services/shopping-item.service';
import { parseItem } from '../../utils/item-input.utils';
import { searchProducts } from '../../utils/product-search.utils';

@Component({
  selector: 'app-list-tab',
  templateUrl: 'list-tab.component.html',
  imports: [IonIcon, ReactiveFormsModule, ShoppingItemComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-h-full flex-col px-screen pb-safe-6' },
})
export class ListTabComponent {
  readonly showRecipes = output();

  private readonly itemService = inject(ShoppingItemService);
  private readonly productService = inject(ProductService);

  private readonly list = resource({ loader: () => this.itemService.list(), defaultValue: [] as ShoppingItem[] });
  private readonly productNames = resource({ loader: () => this.productService.listNames(), defaultValue: [] as string[] });

  // Lire la valeur d'une resource en erreur lève une exception, d'où `hasValue`
  protected readonly items = computed(() => (this.list.hasValue() ? this.list.value() : []));
  private readonly products = computed(() => (this.productNames.hasValue() ? this.productNames.value() : []));
  protected readonly loading = this.list.isLoading;
  protected readonly loadFailed = computed(() => !!this.list.error());
  protected readonly toBuy = computed(() => this.items().filter(({ checked }) => !checked));
  protected readonly inBasket = computed(() => this.items().filter(({ checked }) => checked));

  protected readonly form = inject(NonNullableFormBuilder).group({ name: '' });
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');
  private readonly name = toSignal(this.form.controls.name.valueChanges, { initialValue: '' });
  protected readonly text = computed(() => this.name().trim());
  protected readonly searching = computed(() => !!this.text());
  private readonly typed = computed(() => parseItem(this.text()));
  // Le nom saisi, puis les produits trouvés
  protected readonly choices = computed(() => [this.typed().name, ...searchProducts(this.products(), this.typed().name)]);

  constructor() {
    addIcons({ add, closeOutline, searchOutline, trashOutline });
  }

  protected submit(): void {
    if (this.searching()) void this.add(this.typed().name);
  }

  protected async add(name: string): Promise<void> {
    const item = { ...this.typed(), name };
    this.form.reset();
    this.focusField();
    try {
      await this.itemService.create(item);
      this.reload();
    } catch {
      // Déjà signalé par un toast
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

  protected reload(): void {
    this.list.reload();
    this.productNames.reload();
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

  protected removeItem({ id }: ShoppingItem): void {
    void this.keepOnly((item) => item.id !== id, this.itemService.delete(id));
  }

  protected emptyBasket(): void {
    void this.keepOnly((item) => !item.checked, this.itemService.deleteChecked());
  }

  // Retrait immédiat à l'écran, annulé si l'enregistrement échoue
  private async keepOnly(keep: (item: ShoppingItem) => boolean, saving: Promise<void>): Promise<void> {
    const before = this.list.value();
    this.list.set(before.filter(keep));
    try {
      await saving;
    } catch {
      this.list.set(before);
    }
  }

  private showChecked(id: string, checked: boolean): void {
    this.list.update((items) => items.map((item) => (item.id === id ? { ...item, checked } : item)));
  }

  private focusField(): void {
    this.field().nativeElement.focus();
  }
}
