import { ChangeDetectionStrategy, Component, computed, effect, inject, input, untracked } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IonContent, IonIcon, IonReorderGroup, NavController, ReorderEndCustomEvent } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add } from 'ionicons/icons';

import { SHEET_ROLES } from '../../../../core/constants/sheet.constants';
import { SwipeDirective } from '../../../../core/directives/swipe.directive';
import { SheetService } from '../../../../core/services/sheet.service';
import { addDays, isIsoDate } from '../../../../core/utils/date.utils';
import { DayHeaderComponent } from '../../components/day-header/day-header.component';
import { ProgressCardComponent } from '../../components/progress-card/progress-card.component';
import { TaskCardComponent } from '../../components/task-card/task-card.component';
import { WeekStripComponent } from '../../components/week-strip/week-strip.component';
import { Task } from '../../model/task.model';
import { DayPickerSheetComponent } from '../../sheets/day-picker/day-picker-sheet.component';
import { TaskSheetComponent } from '../../sheets/task/task-sheet.component';
import { TaskStore } from '../../state/task.store';

@Component({
  selector: 'app-day',
  templateUrl: 'day.page.html',
  imports: [
    IonContent,
    IonIcon,
    IonReorderGroup,
    DayHeaderComponent,
    ProgressCardComponent,
    SwipeDirective,
    TaskCardComponent,
    WeekStripComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DayPage {
  // Paramètre d'URL ?date=YYYY-MM-DD
  readonly date = input<string>();

  protected readonly store = inject(TaskStore);
  private readonly sheets = inject(SheetService);
  private readonly nav = inject(NavController);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  protected readonly hasItems = computed(() => this.store.dayItems().length > 0);

  constructor() {
    addIcons({ add });

    // L'URL fait foi ; sans date valide (ouverture, retour des « Réglages », saisie à la main), on y inscrit le jour du store
    effect(() => {
      const date = this.date();
      if (date && isIsoDate(date)) this.store.selectDay(date);
      else this.goToDay(untracked(this.store.selectedDay), true);
    });
  }

  // Chaque changement de jour ajoute une entrée d'historique (le retour remonte les jours)
  protected goToDay(day: string, replaceUrl = false): void {
    void this.router.navigate([], { relativeTo: this.route, queryParams: { date: day }, replaceUrl });
  }

  // Balayage vers la gauche : jour suivant ; vers la droite : jour précédent
  protected swipeDay(direction: number): void {
    this.goToDay(addDays(this.store.selectedDay(), direction));
  }

  protected changeWeek(weeks: number): void {
    this.store.changeWeek(weeks);
  }

  protected reorder(event: ReorderEndCustomEvent): void {
    const { from, to } = event.detail;
    event.detail.complete();
    this.store.moveItem(from, to);
  }

  protected toggle(id: string): void {
    this.store.toggle(id);
  }

  protected openTask(task: Task): void {
    void this.sheets.open(TaskSheetComponent, { task });
  }

  protected openSettings(): void {
    void this.nav.navigateForward('/tasks/settings');
  }

  protected openNewTask(): void {
    void this.sheets.open(TaskSheetComponent);
  }

  protected async openCalendar(): Promise<void> {
    const { data, role } = await this.sheets.open<string>(DayPickerSheetComponent, { day: this.store.selectedDay() });
    if (role === SHEET_ROLES.confirm && data) this.goToDay(data);
  }
}
