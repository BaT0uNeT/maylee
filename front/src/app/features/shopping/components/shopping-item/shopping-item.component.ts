import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { trashOutline } from 'ionicons/icons';

import { CheckButtonComponent } from '@core/components/check-button/check-button.component';
import { PRODUCT_CATEGORIES } from '../../constants/product-category.constants';
import { ShoppingItem } from '../../model/shopping-item.model';

@Component({
  selector: 'app-shopping-item',
  templateUrl: 'shopping-item.component.html',
  imports: [CheckButtonComponent, DecimalPipe, IonIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShoppingItemComponent {
  readonly item = input.required<ShoppingItem>();
  readonly checkable = input(true);
  readonly toggleCheck = output();
  readonly edit = output();
  readonly remove = output();

  protected readonly color = computed(() => PRODUCT_CATEGORIES[this.item().category].color);
  // Seulement dans une liste de courses, pas dans les articles par défaut
  protected readonly reference = computed(() => (this.checkable() ? this.item().reference : undefined));
  protected readonly checkLabel = computed(() => {
    const { name, checked } = this.item();
    return checked ? `Retirer « ${name} » du panier` : `Mettre « ${name} » dans le panier`;
  });
  protected readonly removeLabel = computed(() => `Supprimer « ${this.item().name} »`);

  constructor() {
    addIcons({ trashOutline });
  }
}
