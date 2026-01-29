import { Injectable, signal } from '@angular/core';
import Keycloak from 'keycloak-js';

import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private keycloak = new Keycloak({
    url: environment.apiUrl,
    realm: 'ligasmtg-keycloak',
    clientId: 'mtg-app'
  });

  public authenticated = signal<boolean>(false);
  public userProfile = signal<any>(null);

  async init() {
    try {
      const authenticated = await this.keycloak.init({ 
        onLoad: 'check-sso',
        checkLoginIframe: false,
        silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html'
      });

      this.authenticated.set(authenticated);
      
      if (authenticated) {
        this.userProfile.set(this.keycloak.tokenParsed);
      }
    } catch (error) {
      console.error('Error inicializando Keycloak:', error);
      this.authenticated.set(false);
    }
  }

  get userId(): string | undefined {
    return this.keycloak.tokenParsed?.sub;
  }

  get userEmail(): string | undefined {
    return (this.keycloak.tokenParsed as any)?.email;
  }

  login() {
    return this.keycloak.login({ idpHint: 'google' });
  }

  logout() {
    this.keycloak.logout({ redirectUri: window.location.origin });
  }
}