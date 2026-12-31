import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { IonSpinner } from '@ionic/angular';

// Remplace une liste que l'API n'a pas pu fournir
@Component({
  selector: 'app-load-error',
  templateUrl: 'load-error.component.html',
  imports: [IonSpinner],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col items-center gap-1 py-10 text-center' },
})
export class LoadErrorComponent {
  // Nouvel essai en cours
  readonly loading = input(false);
  readonly retry = output();
}
