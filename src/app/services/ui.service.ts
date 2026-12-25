import { Injectable, inject } from '@angular/core';
import { ToastController } from '@ionic/angular';

/** Retroalimentación inmediata uniforme (ion-toast). */
@Injectable({ providedIn: 'root' })
export class UiService {
  private toastCtrl = inject(ToastController);

  async toast(message: string, kind: 'info' | 'error' = 'info'): Promise<void> {
    const t = await this.toastCtrl.create({
      message,
      duration: kind === 'error' ? 3500 : 2200,
      position: 'top',
      color: kind === 'error' ? 'danger' : 'primary',
    });
    await t.present();
  }
}
