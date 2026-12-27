import { Injectable, inject } from '@angular/core';
import { ToastController } from '@ionic/angular';

// Message d'erreur bref, en haut de l'écran : il ne cache ni le bouton + ni ceux des feuilles
@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly toasts = inject(ToastController);

  async error(message: string): Promise<void> {
    const toast = await this.toasts.create({ message, duration: 4000, position: 'top', color: 'danger' });
    await toast.present();
  }
}
