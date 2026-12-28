import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  IonContent,
  IonIcon,
  IonSegment,
  IonSegmentButton,
  IonSegmentContent,
  IonSegmentView,
  SegmentCustomEvent,
  SegmentValue,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { listOutline, restaurantOutline } from 'ionicons/icons';

import { MenuButtonComponent } from '@core/components/menu-button/menu-button.component';
import { ListTabComponent } from '../../tabs/list-tab/list-tab.component';
import { RecipesTabComponent } from '../../tabs/recipes-tab/recipes-tab.component';

@Component({
  selector: 'app-shopping',
  templateUrl: 'shopping.page.html',
  styleUrl: 'shopping.page.scss',
  imports: [
    IonContent,
    IonIcon,
    IonSegment,
    IonSegmentButton,
    IonSegmentContent,
    IonSegmentView,
    ListTabComponent,
    MenuButtonComponent,
    RecipesTabComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShoppingPage {
  protected readonly tab = signal<SegmentValue | undefined>('list');

  constructor() {
    addIcons({ listOutline, restaurantOutline });
  }

  protected selectTab(event: SegmentCustomEvent): void {
    this.tab.set(event.detail.value);
  }

  protected showRecipes(): void {
    this.tab.set('recipes');
  }
}
