import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, firstValueFrom, map } from 'rxjs';

import { AUTH_URL } from '../constants/api.constants';
import { TOKEN_KEY } from '../constants/auth.constants';
import { Account, Credentials, Registration, Session } from '../model/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  // Gardé sur l'appareil pour rester connecté au prochain lancement
  private readonly state = signal(localStorage.getItem(TOKEN_KEY));
  readonly token = this.state.asReadonly();

  login(credentials: Credentials): Observable<void> {
    return this.openSession('login', credentials);
  }

  register(registration: Registration): Observable<void> {
    return this.openSession('register', registration);
  }

  findAccount(): Promise<Account> {
    return firstValueFrom(this.http.get<Account>(`${AUTH_URL}/me`));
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

  private openSession(path: string, body: Credentials): Observable<void> {
    return this.http.post<Session>(`${AUTH_URL}/${path}`, body).pipe(
      map(({ token }) => {
        localStorage.setItem(TOKEN_KEY, token);
        this.state.set(token);
      }),
    );
  }
}
