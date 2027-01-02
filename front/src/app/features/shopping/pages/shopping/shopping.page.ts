import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, resource, signal } from '@angular/core';
import {
  IonContent,
  IonIcon,
  IonSegment,
  IonSegmentButton,
  IonSegmentContent,
  IonSegmentView,
  IonSpinner,
  SegmentCustomEvent,
  SegmentValue,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { flashOutline, listOutline, restaurantOutline } from 'ionicons/icons';

import { MenuButtonComponent } from '@core/components/menu-button/menu-button.component';
import { AlertService } from '@core/services/alert.service';
import { AuthService } from '@core/services/auth.service';
import { ToastService } from '@core/services/toast.service';
import { RecipeService } from '../../services/recipe.service';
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
    IonSpinner,
    ListTabComponent,
    MenuButtonComponent,
    RecipesTabComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShoppingPage {
  private readonly alerts = inject(AlertService);
  private readonly auth = inject(AuthService);
  private readonly recipes = inject(RecipeService);
  private readonly toasts = inject(ToastService);

  private readonly account = resource({ loader: () => this.auth.findAccount() });
  // Lire la valeur d'une resource en erreur lève une exception, d'où `hasValue`
  protected readonly admin = computed(() => this.account.hasValue() && this.account.value().admin);
  protected readonly refreshing = signal(false);

  protected readonly tab = signal<SegmentValue | undefined>('list');

  constructor() {
    addIcons({ flashOutline, listOutline, restaurantOutline });
  }

  protected async refreshRecipes(): Promise<void> {
    const confirmed = await this.alerts.confirm(
      'Relancer les recettes\u00a0?',
      'Es-tu sûr de vouloir relancer les recettes de la semaine\u00a0? Les recettes actuelles seront remplacées.',
      { text: 'Relancer', role: 'confirm' },
    );
    if (!confirmed) return;
    this.refreshing.set(true);
    try {
      await this.recipes.refresh();
      void this.toasts.success('Demande envoyée : les recettes arriveront dans quelques minutes.');
    } catch (error) {
      const kafkaDown = (error as HttpErrorResponse).status === 503;
      void this.toasts.error(kafkaDown ? "Kafka n'est pas disponible." : "Les recettes n'ont pas pu être relancées.");
    } finally {
      this.refreshing.set(false);
    }
  }

  protected selectTab(event: SegmentCustomEvent): void {
    this.tab.set(event.detail.value);
  }

  protected showRecipes(): void {
    this.tab.set('recipes');
  }
}
