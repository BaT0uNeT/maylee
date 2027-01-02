import { environment } from '../../../environments/environment';

const API_URL = `${environment.apiUrl}/api`;

export const AUTH_URL = `${API_URL}/auth`;
export const ADMIN_URL = `${API_URL}/admin`;
export const TASKS_URL = `${API_URL}/tasks`;
export const CATEGORIES_URL = `${API_URL}/categories`;
export const SHOPPING_LISTS_URL = `${API_URL}/shopping-lists`;
export const SHOPPING_ITEMS_URL = `${API_URL}/shopping-items`;
export const SHOPPING_PRODUCTS_URL = `${API_URL}/shopping-products`;
