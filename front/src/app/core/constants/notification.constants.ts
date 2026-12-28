import { Capacitor } from '@capacitor/core';
import { Channel } from '@capacitor/local-notifications';

// Catégorie de notifications visible dans les réglages Android ; importance 4 : s'affiche en haut de l'écran
export const NOTIFICATION_CHANNEL: Channel = { id: 'reminders', name: 'Rappels', importance: 4, vibration: true };

// L'iPhone n'accepte que 64 notifications programmées par appli
export const MAX_NOTIFICATIONS = Capacitor.getPlatform() === 'ios' ? 64 : Infinity;
