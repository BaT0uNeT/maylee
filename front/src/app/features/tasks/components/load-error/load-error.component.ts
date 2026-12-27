import { ChangeDetectionStrategy, Component, output } from '@angular/core';

// Remplace une liste que l'API n'a pas pu fournir
@Component({
  selector: 'app-load-error',
  templateUrl: 'load-error.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col items-center gap-1 py-10 text-center' },
})
export class LoadErrorComponent {
  readonly retry = output();
}
