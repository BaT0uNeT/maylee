import { Injectable, inject } from '@angular/core';
import { ToastController } from '@ionic/angular';

// Message bref, en haut de l'écran : il ne cache ni le bouton + ni ceux des feuilles
@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly toasts = inject(ToastController);

  success(message: string): Promise<void> {
    return this.show(message, 'success');
  }

  error(message: string): Promise<void> {
    return this.show(message, 'danger');
  }

  private async show(message: string, color: 'success' | 'danger'): Promise<void> {
    const toast = await this.toasts.create({ message, duration: 4000, position: 'top', color });
    await toast.present();
  }
}
