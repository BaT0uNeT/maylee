import { Channel } from '@capacitor/local-notifications';

// Catégorie de notifications visible dans les réglages Android ; importance 4 : s'affiche en haut de l'écran
export const NOTIFICATION_CHANNEL: Channel = { id: 'reminders', name: 'Rappels', importance: 4, vibration: true };
