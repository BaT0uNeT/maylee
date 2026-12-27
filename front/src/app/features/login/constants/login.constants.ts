import { LoginField } from '../model/login.model';

// Champ en cause selon le statut renvoyé par l'API
export const ERROR_FIELDS: Partial<Record<number, LoginField>> = {
  401: 'password',
  403: 'invitationCode',
  409: 'username',
};

// Durée de l'animation de réussite (login.page.scss), avant d'ouvrir les tâches
export const LEAVE_DURATION = 700;
