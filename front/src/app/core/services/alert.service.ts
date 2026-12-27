import { Injectable, inject } from '@angular/core';
import { AlertController } from '@ionic/angular';

@Injectable({ providedIn: 'root' })
export class AlertService {
  private readonly alerts = inject(AlertController);

  // Demande une confirmation ; renvoie `true` si elle est donnée
  async confirm(
    header: string,
    message: string,
    button: { text: string; role: 'confirm' | 'destructive' },
    cancelText = 'Annuler',
  ): Promise<boolean> {
    const alert = await this.alerts.create({ header, message, buttons: [{ text: cancelText, role: 'cancel' }, button] });
    await alert.present();
    const { role } = await alert.onDidDismiss();
    return role === button.role;
  }
}
