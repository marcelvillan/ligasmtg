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
    this.syncUserData();
  }

  // Centralizamos la extracción de datos del token de Keycloak
  private syncUserData() {
    if (this.keycloak.authenticated) {
      const token = this.keycloak.tokenParsed as any;
      this.userEmail.set(token?.email || 'Sin email');
      
      // Extraemos los roles del realm (donde debería estar 'admin-liga')
      const roles = token?.realm_access?.roles || [];
      
      // Actualizamos el usuario local con sus roles
      this.currentUser.update(user => ({
        ...user,
        roles: roles,
        uid: this.keycloak.subject
      }));
    }
  }

  async checkRegistration() {
    if (!this.keycloak.authenticated) return;

    this.syncUserData();
    const uid = this.keycloak.subject;

    this.http.get<any>(`${environment.apiUrl}/users/check/${uid}`).subscribe({
      next: (res) => {
        if (res.registered) {
          // Combinamos los datos del servidor con los roles del token
          this.currentUser.update(user => ({
            ...user,
            username: res.username,
            role: res.role || 'player', // El backend debería decirnos su rol oficial
            joined_leagues: res.joined_leagues || []
          }));
          this.showOnboarding.set(false);
        } else {
          this.showOnboarding.set(true);
        }
      },
      error: (err) => {
        console.error('Error al chequear registro:', err);
        this.showOnboarding.set(true);
      }
    });
  }

  // Función de ayuda para los componentes y HTML
  hasRole(role: string): boolean {
    const roles = this.keycloak.tokenParsed?.realm_access?.roles || [];
    return roles.includes(role);
  }
}