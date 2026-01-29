import { Component, inject, effect, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import Keycloak from 'keycloak-js';
import { KEYCLOAK_EVENT_SIGNAL, KeycloakEventType, ReadyArgs, typeEventArgs } from 'keycloak-angular';
import { UserService } from '../../services/user-service'; // <--- Importa tu servicio

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterLink],
  templateUrl: './header.html',
  styleUrls: ['./header.css']
})
export class HeaderComponent {
  private readonly keycloak = inject(Keycloak);
  private readonly keycloakSignal = inject(KEYCLOAK_EVENT_SIGNAL);
  private readonly http = inject(HttpClient);
  public readonly userService = inject(UserService); // <--- Inyectamos el servicio

  public authenticated = signal<boolean>(this.keycloak.authenticated || false);

  constructor() {
    effect(() => {
      const event = this.keycloakSignal();
      
      if (event.type === KeycloakEventType.Ready) {
        this.authenticated.set(typeEventArgs<ReadyArgs>(event.args));
        this.userService.checkRegistration(); // <--- Usamos la lógica del servicio
      }
      
      if (event.type === KeycloakEventType.AuthSuccess) {
        this.authenticated.set(true);
        this.userService.checkRegistration(); // <--- Usamos la lógica del servicio
      }

      if (event.type === KeycloakEventType.AuthLogout) {
        this.authenticated.set(false);
        this.userService.currentUser.set(null); // <--- Limpiamos el servicio
      }
    });
  }

  // Eliminamos loadDbProfile() de aquí porque ya vive en UserService

  get isAdmin(): boolean {
    return this.keycloak.hasRealmRole('admin-liga');
  }

  login() {
    this.keycloak.login({ idpHint: 'google' });
  }

  logout() {
    this.keycloak.logout({ redirectUri: window.location.origin });
  }
}