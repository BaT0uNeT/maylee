import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { DayProgress } from '../../model/task.model';

@Component({
  selector: 'app-progress-card',
  templateUrl: 'progress-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressCardComponent {
  readonly progress = input.required<DayProgress>();

  protected readonly summary = computed(() => {
    const { done, total } = this.progress();
    return `${done} sur ${total} ${done > 1 ? 'terminées' : 'terminée'}`;
  });
  protected readonly remaining = computed(() => {
    const left = this.progress().total - this.progress().done;
    return left ? `Plus que ${left} ${left > 1 ? 'tâches' : 'tâche'} à faire` : 'Journée terminée, bravo !';
  });
  protected readonly ringLabel = computed(() => `Progression de la journée : ${this.progress().percent} %`);
  // L'anneau a une longueur de 100 (pathLength) : le décalage est le complément du pourcentage
  protected readonly ringOffset = computed(() => 100 - this.progress().percent);
}
