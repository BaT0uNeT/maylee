import { ChangeDetectionStrategy, Component, computed, effect, inject, input, linkedSignal, resource } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IonContent, IonIcon, IonReorderGroup, IonSpinner, NavController, ReorderEndCustomEvent, ViewWillEnter } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add } from 'ionicons/icons';

import { LoadErrorComponent } from '@core/components/load-error/load-error.component';
import { SwipeDirective } from '@core/directives/swipe.directive';
import { SheetService } from '@core/services/sheet.service';
import { moveInArray } from '@core/utils/array.utils';
import { addDays, isIsoDate, todayIso, weekDays } from '@core/utils/date.utils';
import { DayHeaderComponent } from '../../components/day-header/day-header.component';
import { ProgressCardComponent } from '../../components/progress-card/progress-card.component';
import { TaskCardComponent } from '../../components/task-card/task-card.component';
import { WeekStripComponent } from '../../components/week-strip/week-strip.component';
import { Category, DayItem, DayProgress, Task } from '../../model/task.model';
import { CategoryService } from '../../services/category.service';
import { ReminderService } from '../../services/reminder.service';
import { TaskService } from '../../services/task.service';
import { DayPickerSheetComponent } from '../../sheets/day-picker/day-picker-sheet.component';
import { TaskSheetComponent } from '../../sheets/task/task-sheet.component';

@Component({
  selector: 'app-day',
  templateUrl: 'day.page.html',
  imports: [
    IonContent,
    IonIcon,
    IonReorderGroup,
    IonSpinner,
    DayHeaderComponent,
    LoadErrorComponent,
    ProgressCardComponent,
    SwipeDirective,
    TaskCardComponent,
    WeekStripComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DayPage implements ViewWillEnter {
  // Paramètre d'URL ?date=YYYY-MM-DD
  readonly date = input<string>();

  private readonly taskService = inject(TaskService);
  private readonly categoryService = inject(CategoryService);
  private readonly reminders = inject(ReminderService);
  private readonly sheets = inject(SheetService);
  private readonly nav = inject(NavController);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private opened = false;

  // Sans date valide dans l'URL, le jour ne change pas ; à l'ouverture, c'est aujourd'hui
  protected readonly day = linkedSignal<string | undefined, string>({
    source: this.date,
    computation: (date, previous) => (date && isIsoDate(date) ? date : (previous?.value ?? todayIso())),
  });
  private readonly weekStart = linkedSignal(() => weekDays(this.day())[0]);
  protected readonly week = computed(() => weekDays(this.weekStart()));

  private readonly tasks = resource({
    params: () => this.day(),
    loader: ({ params }) => this.taskService.listForDay(params),
    defaultValue: [] as DayItem[],
  });
  private readonly categories = resource({ loader: () => this.categoryService.list(), defaultValue: [] as Category[] });
  private readonly dates = resource({
    params: () => this.week(),
    loader: ({ params }) => this.taskService.listDates(params[0], params[6]),
    defaultValue: [] as string[],
  });

  // Lire la valeur d'une resource en erreur lève une exception, d'où `loadFailed` et `hasValue`
  protected readonly loadFailed = computed(() => !!this.tasks.error() || !!this.categories.error());
  protected readonly markedDays = computed(() => new Set(this.dates.hasValue() ? this.dates.value() : []));
  // Une tâche s'affiche quand sa catégorie est chargée
  protected readonly rows = computed(() => {
    if (this.loadFailed()) return [];
    const categories = new Map(this.categories.value().map((category) => [category.id, category]));
    return this.tasks.value().flatMap((item) => {
      const category = categories.get(item.categoryId);
      return category ? [{ item, category }] : [];
    });
  });
  protected readonly hasItems = computed(() => this.rows().length > 0);
  protected readonly loading = computed(() => this.tasks.isLoading() || this.categories.isLoading());
  // Premier chargement : une tâche ne peut pas être créée sans catégorie à choisir
  protected readonly categoriesLoading = computed(() => this.categories.status() === 'loading');
  // Le contenu arrive d'un coup, sans décalage
  protected readonly ready = computed(() => this.hasItems() || this.loadFailed() || !this.loading());
  protected readonly progress = computed<DayProgress>(() => {
    const total = this.rows().length;
    const done = this.rows().filter(({ item }) => item.done).length;
    return { done, total, percent: total ? Math.round((done / total) * 100) : 0 };
  });

  constructor() {
    addIcons({ add });

    // L'URL fait foi ; sans date valide (ouverture, retour des « Réglages », saisie à la main), on y inscrit le jour affiché
    effect(() => {
      if (this.date() !== this.day()) this.goToDay(this.day(), true);
    });
  }

  // Au retour des « Réglages », les catégories ont pu changer ; à la première ouverture, tout se charge déjà
  ionViewWillEnter(): void {
    if (this.opened) this.reload();
    this.opened = true;
  }

  // Chaque changement de jour ajoute une entrée d'historique (le retour remonte les jours)
  protected goToDay(day: string, replaceUrl = false): void {
    void this.router.navigate([], { relativeTo: this.route, queryParams: { date: day }, replaceUrl });
  }

  // Balayage vers la gauche : jour suivant ; vers la droite : jour précédent
  protected swipeDay(direction: number): void {
    this.goToDay(addDays(this.day(), direction));
  }

  protected changeWeek(weeks: number): void {
    this.weekStart.update((start) => addDays(start, weeks * 7));
  }

  // Changement immédiat à l'écran, annulé si l'enregistrement échoue
  protected async reorder(event: ReorderEndCustomEvent): Promise<void> {
    const { from, to } = event.detail;
    event.detail.complete();
    const day = this.day();
    this.tasks.update((tasks) => moveInArray(tasks, from, to));
    try {
      await this.taskService.reorder(this.tasks.value().map(({ id }) => id));
    } catch {
      if (this.day() === day) this.tasks.update((tasks) => moveInArray(tasks, to, from));
    }
  }

  // Changement immédiat à l'écran, annulé si l'enregistrement échoue
  protected async toggle({ id, done }: Task): Promise<void> {
    this.showDone(id, !done);
    try {
      await this.taskService.setDone(id, !done);
      this.reminders.sync();
    } catch {
      this.showDone(id, done);
    }
  }

  protected reload(): void {
    this.tasks.reload();
    this.categories.reload();
    this.dates.reload();
  }

  protected openTask(task: Task): void {
    void this.openSheet(task);
  }

  protected openSettings(): void {
    void this.nav.navigateForward('/tasks/settings');
  }

  protected openNewTask(): void {
    void this.openSheet();
  }

  protected async openCalendar(): Promise<void> {
    const day = await this.sheets.pick<string>(DayPickerSheetComponent, { day: this.day() });
    if (day) this.goToDay(day);
  }

  // Rechargé même sans enregistrer : une catégorie a pu être créée dans la feuille
  private async openSheet(task?: Task): Promise<void> {
    const refresh = () => {
      this.reload();
      this.reminders.sync();
    };
    await this.sheets.open(TaskSheetComponent, { task, day: this.day(), categories: this.categories.value(), savedLate: refresh });
    refresh();
  }

  private showDone(id: string, done: boolean): void {
    this.tasks.update((tasks) => tasks.map((task) => (task.id === id ? { ...task, done } : task)));
  }
}
