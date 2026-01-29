import { Component, inject, OnInit, signal, effect } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import Keycloak from 'keycloak-js';
import { KEYCLOAK_EVENT_SIGNAL, KeycloakEventType } from 'keycloak-angular';
import { LeagueService } from '../../services/league-service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-league-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './league-list.html',
  styleUrl: './league-list.css'
})
export class LeagueListComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly leagueService = inject(LeagueService);
  private readonly keycloak = inject(Keycloak);
  private readonly keycloakSignal = inject(KEYCLOAK_EVENT_SIGNAL);
  private readonly http = inject(HttpClient);

  private readonly API_URL = environment.apiUrl;

  leagues = signal<any[]>([]);
  showOnboarding = signal(false);
  tempName = '';
  userEmail = '';
  nameError = signal<string | null>(null);

  constructor() {
    effect(() => {
      const event = this.keycloakSignal();
      
      if (event.type === KeycloakEventType.AuthSuccess || event.type === KeycloakEventType.Ready) {
        this.checkUserRegistration();
      }
    });
  }

 ngOnInit(): void {
  this.loadLeagues();
  // Comprobación de seguridad por si el effect se perdió el evento inicial
  if (this.keycloak.authenticated) {
    this.checkUserRegistration();
  }
}
  private loadLeagues(): void {
    this.leagueService.getLeaguesList().subscribe({
      next: (data) => this.leagues.set(Array.isArray(data) ? data : [data]),
      error: (err) => console.error('Error al cargar ligas:', err)
    });
  }

  private async checkUserRegistration() {
    if (this.keycloak.authenticated) {
      const uid = this.keycloak.subject;
      const profile = await this.keycloak.loadUserProfile();
      this.userEmail = profile.email || '';

      // Verificamos si el usuario existe en Postgres
      this.http.get(`${this.API_URL}/users/check/${uid}`).subscribe({
        next: (res: any) => {
          if (!res.registered) {
            this.showOnboarding.set(true);
          }
        },
        error: (err) => console.error('Error al verificar usuario:', err)
      });
    }
  }

  savePlayerName(): void {
    this.nameError.set(null);

    const newUser = {
      uid: this.keycloak.subject,
      username: this.tempName,
      email: this.userEmail,
      role: 'player',
      joinedLeagues: []
    };

    this.http.post(this.API_URL, newUser).subscribe({
      next: () => {
        this.showOnboarding.set(false);
        console.log('✅ Usuario registrado en Postgres');
      },
      error: (err) => {
        if (err.status === 409) {
          this.nameError.set('nombre ya existe, pon otro.');
        } else {
          console.error('Error al guardar:', err);
        }
      }
    });
  }

  goToDetails(id: number): void {
    this.router.navigate(['/league', id]);
  }
}