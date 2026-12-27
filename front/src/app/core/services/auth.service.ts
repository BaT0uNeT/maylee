import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { AUTH_URL } from '../constants/api.constants';
import { TOKEN_KEY } from '../constants/auth.constants';
import { Credentials, Registration, Session } from '../model/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  // Gardé sur l'appareil pour rester connecté au prochain lancement
  private readonly state = signal(localStorage.getItem(TOKEN_KEY));
  readonly token = this.state.asReadonly();

  login(credentials: Credentials): Promise<void> {
    return this.openSession('login', credentials);
  }

  register(registration: Registration): Promise<void> {
    return this.openSession('register', registration);
  }

  // Sans réseau, l'appareil est déconnecté quand même
  logout(): void {
    this.http.post(`${AUTH_URL}/logout`, null).subscribe({ error: () => undefined });
    this.forgetToken();
  }

  forgetToken(): void {
    localStorage.removeItem(TOKEN_KEY);
    this.state.set(null);
  }

  private async openSession(path: string, body: Credentials): Promise<void> {
    const { token } = await firstValueFrom(this.http.post<Session>(`${AUTH_URL}/${path}`, body));
    localStorage.setItem(TOKEN_KEY, token);
    this.state.set(token);
  }
}
