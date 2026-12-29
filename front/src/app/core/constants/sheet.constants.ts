// Feuille du bas, hauteur selon le contenu (styles dans theme/sheets.scss).
// expandToScroll: false : dans une zone qui défile, glisser vers le haut fait défiler au lieu de tirer la feuille
export const SHEET_OPTIONS = { cssClass: 'sheet', breakpoints: [0, 1], initialBreakpoint: 1, expandToScroll: false };

// Rôle transmis à la fermeture d'une feuille (dismiss / onWillDismiss)
export const SHEET_ROLES = { confirm: 'confirm', remove: 'remove', create: 'create', edit: 'edit' } as const;
