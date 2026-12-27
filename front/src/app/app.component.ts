import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { IonApp, IonIcon, IonMenu, IonMenuToggle, IonRouterLinkWithHref, IonRouterOutlet, NavController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { cartOutline, checkmarkCircleOutline, closeOutline, logOutOutline } from 'ionicons/icons';

import { MODULES } from './core/constants/modules.constants';
import { AuthService } from './core/services/auth.service';
import { UpdateService } from './core/services/update.service';
import { fadeIn } from './core/utils/page-fade.utils';
import { ReminderService } from './features/tasks/services/reminder.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonIcon, IonMenu, IonMenuToggle, IonRouterLinkWithHref, IonRouterOutlet, RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  private readonly auth = inject(AuthService);
  private readonly nav = inject(NavController);

  protected readonly modules = MODULES;

  constructor() {
    addIcons({ cartOutline, checkmarkCircleOutline, closeOutline, logOutOutline });
    inject(UpdateService).start();
    inject(ReminderService).start();
  }

  protected logout(): void {
    this.auth.logout();
    void this.nav.navigateRoot('/login', { animated: true, animation: fadeIn });
  }
}
