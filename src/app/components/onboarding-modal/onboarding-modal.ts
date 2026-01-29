import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import Keycloak from 'keycloak-js';
import { UserService } from '../../services/user-service';

import { environment } from '../../../environments/environment';
@Component({
  selector: 'app-onboarding-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './onboarding-modal.html',
  styleUrl: './onboarding-modal.css'
})
export class OnboardingModal {
  private readonly http = inject(HttpClient);
  private readonly keycloak = inject(Keycloak);
  public readonly userService = inject(UserService);

  tempName = '';
  nameError = signal<string | null>(null);

  async savePlayerName(): Promise<void> {
    this.nameError.set(null);

    // 1. Aseguramos los datos desde Keycloak directamente
    // El email a veces viene en 'idTokenParsed' o 'tokenParsed'
    const token = this.keycloak.tokenParsed as any;
    const email = token?.email || ''; 

    if (!this.tempName.trim()) {
      this.nameError.set('Escribe un nombre de jugador.');
      return;
    }

    const newUser = {
      uid: this.keycloak.subject, // UUID de Keycloak
      username: this.tempName,
      email: email, 
      role: 'player',
      joinedLeagues: []
    };

    console.log('Intentando registrar:', newUser);

    this.http.post(`${environment.apiUrl}/users`, newUser).subscribe({
      next: (res: any) => {
        console.log('✅ Usuario registrado correctamente');
        this.userService.currentUser.set(res);
        this.userService.showOnboarding.set(false);
      },
      error: (err) => {
        if (err.status === 409) {
          // Si te sale esto, mira tu tabla 'users' en Postgres
          this.nameError.set('El nombre o el usuario ya existen en el sistema.');
        } else {
          console.error('Error al registrar usuario:', err);
          this.nameError.set('Error en el servidor. Inténtalo más tarde.');
        }
      }
    });
  }
}