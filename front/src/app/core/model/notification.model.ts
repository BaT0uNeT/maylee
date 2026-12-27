export interface AppNotification {
  id: string;
  at: Date;
  title: string;
  body: string;
  // Texte affiché quand on déplie la notification
  largeBody?: string;
  // Rendu à l'appli quand on touche la notification
  data: Record<string, string>;
}
