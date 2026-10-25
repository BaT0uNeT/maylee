import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { IonIcon, ModalController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { closeOutline } from 'ionicons/icons';

// Titre et croix de fermeture d'une feuille du bas
@Component({
  selector: 'app-sheet-header',
  templateUrl: 'sheet-header.component.html',
  imports: [IonIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex items-center justify-between gap-2' },
})
export class SheetHeaderComponent {
  readonly heading = input.required<string>();

  private readonly modals = inject(ModalController);

  constructor() {
    addIcons({ closeOutline });
  }

  protected close(): void {
    void this.modals.dismiss();
  }
}
