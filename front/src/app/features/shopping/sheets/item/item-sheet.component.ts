import { ChangeDetectionStrategy, Component, ElementRef, OnInit, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { IonIcon, IonSpinner } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { closeOutline } from 'ionicons/icons';

import { SheetHeaderComponent } from '@core/components/sheet-header/sheet-header.component';
import { CATEGORY_COLOR_CLASSES } from '@core/constants/category-colors.constants';
import { SHEET_ROLES } from '@core/constants/sheet.constants';
import { SheetService } from '@core/services/sheet.service';
import { CategoryBadgeComponent } from '../../components/category-badge/category-badge.component';
import { PRODUCT_CATEGORIES } from '../../constants/product-category.constants';
import { ProductCategory } from '../../model/product.model';
import { ShoppingItem } from '../../model/shopping-item.model';
import { ShoppingItemService } from '../../services/shopping-item.service';
import { parseQuantity } from '../../utils/shopping-item.utils';

// Quantité et catégorie d'un article ; se ferme avec le rôle `confirm` une fois enregistré, `remove` pour le supprimer
@Component({
  selector: 'app-item-sheet',
  templateUrl: 'item-sheet.component.html',
  imports: [CategoryBadgeComponent, IonIcon, IonSpinner, ReactiveFormsModule, SheetHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ItemSheetComponent implements OnInit {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly sheets = inject(SheetService);
  private readonly service = inject(ShoppingItemService);

  readonly item = input.required<ShoppingItem>();
  // Appelée si l'enregistrement se termine une fois la feuille refermée
  readonly savedLate = input<() => void>();
  protected readonly saving = signal(false);

  protected readonly form = inject(NonNullableFormBuilder).group({
    quantity: ['', ({ value }: AbstractControl<string>) => (parseQuantity(value) ? null : { quantity: true })],
  });

  protected readonly category = linkedSignal(() => this.item().category);
  protected readonly categoryLabel = computed(() => PRODUCT_CATEGORIES[this.category()].label);
  protected readonly chips = computed(() =>
    (Object.keys(PRODUCT_CATEGORIES) as ProductCategory[]).map((category) => {
      const { label, color } = PRODUCT_CATEGORIES[category];
      const { bg, fg, border } = CATEGORY_COLOR_CLASSES[color];
      const selected = category === this.category();
      return { category, label, selected, classes: selected ? `${bg} ${fg} ${border}` : 'border-border-soft bg-surface text-ink' };
    }),
  );

  constructor() {
    addIcons({ closeOutline });
  }

  // Les entrées d'une feuille ne sont connues qu'ici, pas à la construction
  ngOnInit(): void {
    const { quantity, unit } = this.item();
    if (quantity) this.form.setValue({ quantity: `${String(quantity).replace('.', ',')} ${unit ?? ''}`.trim() });
  }

  // Le curseur reste dans le champ pour saisir une autre quantité
  protected clearQuantity(field: HTMLInputElement): void {
    this.form.controls.quantity.reset();
    field.focus();
  }

  protected selectCategory(category: ProductCategory): void {
    this.category.set(category);
  }

  // La liste s'en charge, comme avec la corbeille de la ligne
  protected remove(): void {
    if (!this.saving()) void this.sheets.close(this.host, undefined, SHEET_ROLES.remove);
  }

  protected async save(): Promise<void> {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    try {
      await this.service.update(this.item().id, { ...parseQuantity(this.form.getRawValue().quantity), category: this.category() });
      if (!(await this.sheets.close(this.host, undefined, SHEET_ROLES.confirm))) this.savedLate()?.();
    } finally {
      this.saving.set(false);
    }
  }
}
