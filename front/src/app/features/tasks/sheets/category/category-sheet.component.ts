import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AlertController, IonIcon, IonToggle, ModalController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { checkmarkOutline, starOutline } from 'ionicons/icons';

import { SheetHeaderComponent } from '../../../../core/components/sheet-header/sheet-header.component';
import { SHEET_ROLES } from '../../../../core/constants/sheet.constants';
import { CATEGORY_COLOR_CLASSES, CATEGORY_COLOR_NAMES, CATEGORY_COLORS } from '../../constants/category-colors.constants';
import { Category } from '../../model/task.model';
import { CategoryStore } from '../../state/category.store';

// Création, ou modification si `category` est fournie ; renvoie l'id à la fermeture
@Component({
  selector: 'app-category-sheet',
  templateUrl: 'category-sheet.component.html',
  imports: [IonIcon, IonToggle, ReactiveFormsModule, SheetHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategorySheetComponent implements OnInit {
  private readonly modals = inject(ModalController);
  private readonly store = inject(CategoryStore);
  private readonly alerts = inject(AlertController);

  readonly category = input<Category>();

  protected readonly form = inject(NonNullableFormBuilder).group({
    label: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(20)]],
    color: this.store.freeColor(),
    isDefault: false,
  });
  private readonly value = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });

  protected readonly heading = computed(() => (this.category() ? 'Modifier la catégorie' : 'Nouvelle catégorie'));
  protected readonly submitLabel = computed(() => (this.category() ? 'Enregistrer' : 'Créer la catégorie'));
  // La dernière catégorie ne se supprime pas : une tâche en a toujours une
  protected readonly canDelete = computed(() => !!this.category() && this.store.categories().length > 1);
  protected readonly labelLength = computed(() => this.value().label?.length ?? 0);
  protected readonly taken = computed(() => this.store.hasLabel(this.value().label ?? '', this.category()?.id));
  protected readonly colors = computed(() =>
    CATEGORY_COLORS.map((color) => {
      const classes = CATEGORY_COLOR_CLASSES[color];
      const selected = color === this.value().color;
      return {
        color,
        name: CATEGORY_COLOR_NAMES[color],
        selected,
        classes: selected ? `${classes.bg} ${classes.fg} ${classes.border}` : `${classes.bg} border-transparent`,
      };
    }),
  );

  constructor() {
    addIcons({ checkmarkOutline, starOutline });
  }

  // Les entrées d'une feuille ne sont connues qu'ici, pas à la construction
  ngOnInit(): void {
    const category = this.category();
    if (category) this.form.setValue({ label: category.label, color: category.color, isDefault: !!category.isDefault });
  }

  protected selectColor(color: Category['color']): void {
    this.form.controls.color.setValue(color);
  }

  protected async save(): Promise<void> {
    if (this.form.invalid || this.taken()) return;
    const { label, color, isDefault } = this.form.getRawValue();
    const editing = this.category();
    let id: string;
    if (editing) {
      await this.store.update(editing.id, label, color);
      id = editing.id;
    } else {
      id = (await this.store.create(label, color)).id;
    }
    if (isDefault !== !!editing?.isDefault) await this.store.setDefault(isDefault ? id : undefined);
    await this.modals.dismiss(id, SHEET_ROLES.confirm);
  }

  // Catégorie utilisée : on choisit celle qui reprend ses tâches
  protected async delete(): Promise<void> {
    const category = this.category()!;
    const count = (await this.store.taskCounts())[category.id] ?? 0;
    const others = this.store.categories().filter(({ id }) => id !== category.id);
    const alert = await this.alerts.create({
      header: `Supprimer « ${category.label} »\u00a0?`,
      message: count
        ? count === 1
          ? '1 tâche utilise cette catégorie. La déplacer vers :'
          : `${count} tâches utilisent cette catégorie. Les déplacer vers :`
        : 'Cette action est définitive.',
      inputs: count ? others.map(({ id, label }, index) => ({ type: 'radio', label, value: id, checked: index === 0 })) : [],
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        { text: 'Supprimer', role: 'destructive' },
      ],
    });
    await alert.present();
    const { data, role } = await alert.onDidDismiss<{ values?: string }>();
    if (role !== 'destructive') return;
    await this.store.delete(category.id, data?.values ?? others[0].id);
    await this.modals.dismiss(category.id, SHEET_ROLES.remove);
  }
}
