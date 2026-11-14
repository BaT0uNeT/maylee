import { I18nPluralPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, resource } from '@angular/core';
import { IonContent, IonIcon, IonReorder, IonReorderGroup, NavController, ReorderEndCustomEvent } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, chevronBackOutline, chevronForwardOutline, reorderTwoOutline } from 'ionicons/icons';

import { SHEET_ROLES } from '../../../../core/constants/sheet.constants';
import { SheetService } from '../../../../core/services/sheet.service';
import { CATEGORY_COLOR_CLASSES } from '../../constants/category-colors.constants';
import { Category } from '../../model/task.model';
import { CategorySheetComponent } from '../../sheets/category/category-sheet.component';
import { CategoryStore } from '../../state/category.store';

@Component({
  selector: 'app-categories',
  templateUrl: 'categories.page.html',
  imports: [I18nPluralPipe, IonContent, IonIcon, IonReorder, IonReorderGroup],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoriesPage {
  private readonly store = inject(CategoryStore);
  private readonly nav = inject(NavController);
  private readonly sheets = inject(SheetService);

  private readonly counts = resource({
    loader: () => this.store.taskCounts(),
    defaultValue: {} as Record<string, number>,
  });
  protected readonly rows = computed(() =>
    this.store.categories().map((category) => ({
      category,
      count: this.counts.value()[category.id] ?? 0,
      colors: CATEGORY_COLOR_CLASSES[category.color],
      reorderLabel: `Déplacer « ${category.label} »`,
    })),
  );

  constructor() {
    addIcons({ add, chevronBackOutline, chevronForwardOutline, reorderTwoOutline });
  }

  protected back(): void {
    void this.nav.navigateBack('/tasks/day');
  }

  // Après une suppression, la catégorie qui reprend les tâches change de total
  protected async edit(category: Category): Promise<void> {
    const { role } = await this.sheets.open(CategorySheetComponent, { category });
    if (role === SHEET_ROLES.remove) this.counts.reload();
  }

  protected reorder(event: ReorderEndCustomEvent): void {
    const { from, to } = event.detail;
    event.detail.complete();
    this.store.move(from, to);
  }

  protected create(): void {
    void this.sheets.open(CategorySheetComponent);
  }
}
