import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input } from '@angular/core';
import { IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  basketOutline,
  eggOutline,
  ellipsisHorizontalOutline,
  fishOutline,
  homeOutline,
  nutritionOutline,
  snowOutline,
  wineOutline,
} from 'ionicons/icons';

import { CATEGORY_COLOR_CLASSES } from '@core/constants/category-colors.constants';
import { PRODUCT_CATEGORIES } from '../../constants/product-category.constants';
import { ProductCategory } from '../../model/product.model';

// Pastille ronde avec l'icône et la couleur d'une catégorie de produits
@Component({
  selector: 'app-category-badge',
  templateUrl: 'category-badge.component.html',
  imports: [IonIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex-none' },
})
export class CategoryBadgeComponent {
  readonly category = input.required<ProductCategory>();
  readonly small = input(false, { transform: booleanAttribute });
  // Icône seule, sans fond
  readonly plain = input(false, { transform: booleanAttribute });

  protected readonly icon = computed(() => PRODUCT_CATEGORIES[this.category()].icon);
  protected readonly classes = computed(() => {
    const { bg, fg } = CATEGORY_COLOR_CLASSES[PRODUCT_CATEGORIES[this.category()].color];
    return this.plain() ? fg : `${bg} ${fg} ${this.small() ? 'size-7' : 'size-9'}`;
  });

  constructor() {
    addIcons({
      basketOutline,
      breadOutline: 'assets/icon/bread.svg',
      drumstickOutline: 'assets/icon/drumstick.svg',
      eggOutline,
      ellipsisHorizontalOutline,
      fishOutline,
      homeOutline,
      nutritionOutline,
      snowOutline,
      wineOutline,
    });
  }
}
