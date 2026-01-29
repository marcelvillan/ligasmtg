import { Component, inject, effect } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { HeaderComponent } from './components/header/header';
import { OnboardingModal } from './components/onboarding-modal/onboarding-modal';
import { UserService } from './services/user-service'; // Ajusta la ruta si es necesario
import { KEYCLOAK_EVENT_SIGNAL, KeycloakEventType } from 'keycloak-angular';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, HeaderComponent, OnboardingModal],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  // DEBE SER PUBLIC PARA QUE EL HTML LO VEA
  public readonly userService = inject(UserService);
  private readonly keycloakSignal = inject(KEYCLOAK_EVENT_SIGNAL);

  constructor() {
    effect(() => {
      const event = this.keycloakSignal();
      
      // Cuando Keycloak esté listo o el login sea exitoso, verificamos registro
      if (event.type === KeycloakEventType.Ready || event.type === KeycloakEventType.AuthSuccess) {
        this.userService.checkRegistration();
      }
    });
  }
}