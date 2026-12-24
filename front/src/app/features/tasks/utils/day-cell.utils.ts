import { formatDate } from '@angular/common';

import { parseIsoDate, todayIso } from '../../../core/utils/date.utils';

// Libellé lu par les lecteurs d'écran : « dimanche 25 octobre, aujourd'hui »
export function dayAriaLabel(iso: string, locale: string): string {
  return formatDate(parseIsoDate(iso), 'EEEE d MMMM', locale) + (iso === todayIso() ? ", aujourd'hui" : '');
}

export function dayDotClass(marked: boolean, selected: boolean): string {
  return !marked ? 'bg-transparent' : selected ? 'bg-on-primary' : 'bg-coral';
}
