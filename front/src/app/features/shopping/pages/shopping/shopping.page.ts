import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonContent } from '@ionic/angular';

import { MenuButtonComponent } from '@core/components/menu-button/menu-button.component';

@Component({
  selector: 'app-shopping',
  templateUrl: 'shopping.page.html',
  imports: [IonContent, MenuButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShoppingPage {}
