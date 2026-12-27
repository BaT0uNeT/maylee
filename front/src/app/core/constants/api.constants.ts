import { environment } from '../../../environments/environment';

const API_URL = `${environment.apiUrl}/api`;

export const AUTH_URL = `${API_URL}/auth`;
export const TASKS_URL = `${API_URL}/tasks`;
export const CATEGORIES_URL = `${API_URL}/categories`;
