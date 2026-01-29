import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import Keycloak from 'keycloak-js';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);
  private keycloak = inject(Keycloak);

  showOnboarding = signal(false);
  currentUser = signal<any>(null);
  userEmail = signal<string>('');

  constructor() {
    this.syncEmailWithToken();
  }

  private syncEmailWithToken() {
    if (this.keycloak.authenticated) {
      const token = this.keycloak.tokenParsed as any;
      // Keycloak guarda el email en el tokenParsed
      this.userEmail.set(token?.email || 'Sin email');
    }
  }

  async checkRegistration() {
    if (!this.keycloak.authenticated) return;

    // Actualizamos el email por si acaso no se hizo en el constructor
    this.syncEmailWithToken();

    const uid = this.keycloak.subject;

    this.http.get<any>(`${environment.apiUrl}/users/check/${uid}`).subscribe({
      next: (res) => {
        if (res.registered) {
          this.currentUser.set({
            uid: uid,
            username: res.username,
            joined_leagues: res.joined_leagues || []
          });
          this.showOnboarding.set(false);
        } else {
          this.showOnboarding.set(true);
        }
      },
      error: (err) => {
        console.error('Error al chequear registro:', err);
        // Si la API falla (404), asumimos que hay que registrarlo
        this.showOnboarding.set(true);
      }
    });
  }
}