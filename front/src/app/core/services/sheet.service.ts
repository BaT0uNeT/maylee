import { Injectable, Type, inject } from '@angular/core';
import { ActionSheetController, ModalController } from '@ionic/angular';

import { SHEET_OPTIONS } from '../constants/sheet.constants';

// Ouvre les feuilles du bas et attend leur fermeture
@Injectable({ providedIn: 'root' })
export class SheetService {
  private readonly modals = inject(ModalController);
  private readonly actionSheets = inject(ActionSheetController);

  // Renvoie les données et le rôle de fermeture
  async open<T>(component: Type<unknown>, componentProps?: Record<string, unknown>) {
    const sheet = await this.modals.create({ ...SHEET_OPTIONS, component, componentProps });
    await sheet.present();
    return sheet.onWillDismiss<T>();
  }

  // Liste de choix ; renvoie la valeur choisie, ou `undefined` si on la referme
  async choose<T>(header: string, options: { name: string; value: T }[], current: T): Promise<T | undefined> {
    const sheet = await this.actionSheets.create({
      header,
      buttons: options.map(({ name, value }) => ({
        text: name,
        role: value === current ? 'selected' : undefined,
        data: value,
      })),
    });
    await sheet.present();
    return (await sheet.onDidDismiss<T>()).data;
  }
}
