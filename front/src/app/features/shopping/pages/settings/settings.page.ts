import { ChangeDetectionStrategy, Component, computed, inject, resource } from '@angular/core';
import { IonContent, IonIcon, NavController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { chevronBackOutline } from 'ionicons/icons';

import { ItemListComponent } from '../../components/item-list/item-list.component';
import { ShoppingListService } from '../../services/shopping-list.service';

@Component({
  selector: 'app-shopping-settings',
  templateUrl: 'settings.page.html',
  imports: [IonContent, IonIcon, ItemListComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsPage {
  private readonly lists = inject(ShoppingListService);
  private readonly nav = inject(NavController);

  private readonly savedList = resource({ loader: () => this.lists.findDefault() });
  // Lire la valeur d'une resource en erreur lève une exception, d'où `hasValue`
  protected readonly listId = computed(() => (this.savedList.hasValue() ? this.savedList.value().id : undefined));
  protected readonly listLoading = this.savedList.isLoading;
  protected readonly listFailed = computed(() => !!this.savedList.error());

  constructor() {
    addIcons({ chevronBackOutline });
  }

  protected reloadList(): void {
    this.savedList.reload();
  }

  protected back(): void {
    void this.nav.navigateBack('/shopping');
  }
}
