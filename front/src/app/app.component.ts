import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { IonApp, IonIcon, IonMenu, IonMenuToggle, IonRouterLinkWithHref, IonRouterOutlet } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { cartOutline, checkmarkCircleOutline, closeOutline } from 'ionicons/icons';

import { MODULES } from './core/constants/modules.constants';
import { UpdateService } from './core/services/update.service';
import { ReminderService } from './features/tasks/services/reminder.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonIcon, IonMenu, IonMenuToggle, IonRouterLinkWithHref, IonRouterOutlet, RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  protected readonly modules = MODULES;

  constructor() {
    addIcons({ cartOutline, checkmarkCircleOutline, closeOutline });
    inject(UpdateService).start();
    inject(ReminderService).start();
  }
}
