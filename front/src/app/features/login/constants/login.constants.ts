import { LoginField } from '../model/login.model';

// Champ en cause selon le statut renvoyé par l'API
export const ERROR_FIELDS: Partial<Record<number, LoginField>> = {
  401: 'password',
  403: 'invitationCode',
  409: 'username',
};

// Durée de l'animation de réussite (login.page.scss), avant d'ouvrir les tâches
export const LEAVE_DURATION = 700;

export const IOS_INSTALL_STEPS = [
  { icon: 'share-outline', title: 'Dans Safari, touche Partager', hint: 'Si tu ne le vois pas, il est dans le menu « ••• »' },
  { icon: 'add-circle-outline', title: 'Choisis « Sur l\'écran d\'accueil »', hint: 'Plus bas dans la liste, parfois sous « Voir plus »' },
  { icon: 'phone-portrait-outline', title: 'Ouvre Maylee depuis son icône', hint: 'Puis connecte-toi' },
];
