import { ChangeDetectionStrategy, Component, ElementRef, OnInit, computed, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AlertController, IonIcon, IonSpinner, IonToggle } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { checkmarkOutline, starOutline } from 'ionicons/icons';

import { SheetHeaderComponent } from '@core/components/sheet-header/sheet-header.component';
import { SHEET_ROLES } from '@core/constants/sheet.constants';
import { SheetService } from '@core/services/sheet.service';
import { ToastService } from '@core/services/toast.service';
import { CATEGORY_COLOR_CLASSES, CATEGORY_COLOR_NAMES, CATEGORY_COLORS } from '@core/constants/category-colors.constants';
import { Category } from '../../model/task.model';
import { CategoryService } from '../../services/category.service';
import { freeColor, isLabelTaken } from '../../utils/category.utils';

// Création, ou modification si `category` est fournie ; renvoie la catégorie à la fermeture
@Component({
  selector: 'app-category-sheet',
  templateUrl: 'category-sheet.component.html',
  imports: [IonIcon, IonSpinner, IonToggle, ReactiveFormsModule, SheetHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategorySheetComponent implements OnInit {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly sheets = inject(SheetService);
  private readonly service = inject(CategoryService);
  private readonly alerts = inject(AlertController);
  private readonly toasts = inject(ToastService);

  readonly category = input<Category>();
  // Toutes celles du compte
  readonly categories = input.required<Category[]>();
  // Appelée si l'enregistrement se termine une fois la feuille refermée
  readonly savedLate = input<() => void>();
  protected readonly pending = signal<'save' | 'delete' | undefined>(undefined);

  protected readonly form = inject(NonNullableFormBuilder).group({
    label: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(20)]],
    color: 1 as Category['color'],
    isDefault: false,
  });
  private readonly value = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });

  protected readonly heading = computed(() => (this.category() ? 'Modifier la catégorie' : 'Nouvelle catégorie'));
  protected readonly submitLabel = computed(() => (this.category() ? 'Enregistrer' : 'Créer la catégorie'));
  // La dernière catégorie ne se supprime pas : une tâche en a toujours une
  protected readonly canDelete = computed(() => !!this.category() && this.categories().length > 1);
  protected readonly labelLength = computed(() => this.value().label?.length ?? 0);
  protected readonly taken = computed(() => isLabelTaken(this.categories(), this.value().label ?? '', this.category()?.id));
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
    else this.form.controls.color.setValue(freeColor(this.categories()));
  }

  protected selectColor(color: Category['color']): void {
    this.form.controls.color.setValue(color);
  }

  protected async save(): Promise<void> {
    if (this.form.invalid || this.taken() || this.pending()) return;
    const { label, color, isDefault } = this.form.getRawValue();
    const changes = { label: label.trim(), color };
    const editing = this.category();
    this.pending.set('save');
    try {
      if (editing) await this.service.update(editing.id, changes);
      const category = editing ? { ...editing, ...changes } : await this.service.create(changes);
      try {
        if (isDefault !== !!editing?.isDefault) await this.service.setDefault(isDefault ? category.id : undefined);
      } finally {
        // La catégorie est enregistrée, même si « par défaut » ne l'est pas : réessayer la créerait deux fois
        await this.close(category, SHEET_ROLES.confirm);
      }
    } finally {
      this.pending.set(undefined);
    }
  }

  // Catégorie utilisée : on choisit celle qui reprend ses tâches
  protected async delete(): Promise<void> {
    if (this.pending()) return;
    const category = this.category()!;
    let count: number;
    this.pending.set('delete');
    try {
      count = (await this.service.taskCounts())[category.id] ?? 0;
    } catch {
      void this.toasts.error('Suppression impossible pour le moment. Réessaie plus tard.');
      return;
    } finally {
      this.pending.set(undefined);
    }
    const others = this.categories().filter(({ id }) => id !== category.id);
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
    this.pending.set('delete');
    try {
      await this.service.delete(category.id, data?.values ?? others[0].id);
      await this.close(null, SHEET_ROLES.remove);
    } finally {
      this.pending.set(undefined);
    }
  }

  private async close(category: Category | null, role: string): Promise<void> {
    if (!(await this.sheets.close(this.host, category, role))) this.savedLate()?.();
  }
}
