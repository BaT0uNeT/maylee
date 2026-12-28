import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-recipes-tab',
  templateUrl: 'recipes-tab.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block px-screen pt-4 pb-safe-6' },
})
export class RecipesTabComponent {}
