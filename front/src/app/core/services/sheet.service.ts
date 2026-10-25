import { Injectable, Type, inject } from '@angular/core';
import { ModalController } from '@ionic/angular';

import { SHEET_OPTIONS } from '../constants/sheet.constants';

// Ouvre une feuille du bas et attend sa fermeture (données et rôle)
@Injectable({ providedIn: 'root' })
export class SheetService {
  private readonly modals = inject(ModalController);

  async open<T>(component: Type<unknown>, componentProps?: Record<string, unknown>) {
    const sheet = await this.modals.create({ ...SHEET_OPTIONS, component, componentProps });
    await sheet.present();
    return sheet.onWillDismiss<T>();
  }
}
