import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { addCircleOutline, phonePortraitOutline, shareOutline } from 'ionicons/icons';

import { SheetHeaderComponent } from '@core/components/sheet-header/sheet-header.component';
import { IOS_INSTALL_STEPS } from '../../constants/login.constants';

// Étapes d'installation sur iPhone : iOS ne laisse pas un site s'installer d'un simple bouton
@Component({
  selector: 'app-install-sheet',
  templateUrl: 'install-sheet.component.html',
  imports: [IonIcon, SheetHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InstallSheetComponent {
  protected readonly steps = IOS_INSTALL_STEPS;

  constructor() {
    addIcons({ addCircleOutline, phonePortraitOutline, shareOutline });
  }
}
