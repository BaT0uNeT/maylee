import { Registration } from '@core/model/auth.model';

export type LoginField = keyof Registration;

export interface LoginError {
  message: string;
  // Absent : l'erreur ne vient pas d'un champ
  field?: LoginField;
}
