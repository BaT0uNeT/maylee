import { I18nPluralPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, resource } from '@angular/core';
import { IonIcon, IonReorder, IonReorderGroup, IonSpinner, ReorderEndCustomEvent } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, chevronForwardOutline, reorderTwoOutline } from 'ionicons/icons';

import { LoadErrorComponent } from '@core/components/load-error/load-error.component';
import { SHEET_ROLES } from '@core/constants/sheet.constants';
import { SheetService } from '@core/services/sheet.service';
import { moveInArray } from '@core/utils/array.utils';
import { CATEGORY_COLOR_CLASSES } from '@core/constants/category-colors.constants';
import { Category } from '../../model/task.model';
import { CategoryService } from '../../services/category.service';
import { CategorySheetComponent } from '../../sheets/category/category-sheet.component';

// Catégories à créer, modifier et réordonner
@Component({
  selector: 'app-category-list',
  templateUrl: 'category-list.component.html',
  imports: [I18nPluralPipe, IonIcon, IonReorder, IonReorderGroup, IonSpinner, LoadErrorComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-1' },
})
export class CategoryListComponent {
  private readonly service = inject(CategoryService);
  private readonly sheets = inject(SheetService);

  private readonly categories = resource({ loader: () => this.service.list(), defaultValue: [] as Category[] });
  private readonly counts = resource({
    loader: () => this.service.taskCounts(),
    defaultValue: {} as Record<string, number>,
  });
  protected readonly loading = computed(() => this.categories.isLoading());
  protected readonly loadFailed = computed(() => !!this.categories.error());
  // Lire la valeur d'une resource en erreur lève une exception, d'où `loadFailed` et `hasValue`
  protected readonly rows = computed(() =>
    (this.loadFailed() ? [] : this.categories.value()).map((category) => ({
      category,
      // Absent si l'API ne l'a pas fourni : mieux vaut rien qu'un faux « Aucune tâche »
      count: this.counts.hasValue() ? (this.counts.value()[category.id] ?? 0) : undefined,
      colors: CATEGORY_COLOR_CLASSES[category.color],
      reorderLabel: `Déplacer « ${category.label} »`,
    })),
  );

  constructor() {
    addIcons({ add, chevronForwardOutline, reorderTwoOutline });
  }

  protected edit(category: Category): Promise<void> {
    return this.openSheet(category);
  }

  protected create(): Promise<void> {
    return this.openSheet();
  }

  // Changement immédiat à l'écran, annulé si l'enregistrement échoue
  protected async reorder(event: ReorderEndCustomEvent): Promise<void> {
    const { from, to } = event.detail;
    event.detail.complete();
    this.categories.update((categories) => moveInArray(categories, from, to));
    try {
      await this.service.reorder(this.categories.value().map(({ id }) => id));
    } catch {
      this.categories.update((categories) => moveInArray(categories, to, from));
    }
  }

  protected reload(): void {
    this.categories.reload();
    this.counts.reload();
  }

  private async openSheet(category?: Category): Promise<void> {
    const { role } = await this.sheets.open(CategorySheetComponent, {
      category,
      categories: this.categories.value(),
      savedLate: () => this.reload(),
    });
    if (role === SHEET_ROLES.confirm || role === SHEET_ROLES.remove) this.reload();
  }
}
