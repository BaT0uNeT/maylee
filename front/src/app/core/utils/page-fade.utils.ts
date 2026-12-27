import { AnimationBuilder, createAnimation } from '@ionic/angular';

// Ouvre une page en fondu, à la place du glissement d'Ionic
export const fadeIn: AnimationBuilder = (_baseEl: HTMLElement, { enteringEl }: { enteringEl: HTMLElement }) =>
  createAnimation()
    .addElement(enteringEl)
    .duration(300)
    .easing('ease-out')
    .beforeRemoveClass('ion-page-invisible')
    .fromTo('opacity', 0, 1);
