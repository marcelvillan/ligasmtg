import { Component, OnInit, inject, ChangeDetectorRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import Keycloak from 'keycloak-js';
import { LeagueService } from '../../services/league-service';
import { UserService } from '../../services/user-service';
import { CalendarComponent } from '../calendar/calendar';
import confetti from 'canvas-confetti';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-league-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, CalendarComponent],
  templateUrl: './league-detail.html',
  styleUrl: './league-detail.css'
})
export class LeagueDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private leagueService = inject(LeagueService);
  private cdr = inject(ChangeDetectorRef);
  private http = inject(HttpClient);
  private keycloak = inject(Keycloak);
  public readonly userService = inject(UserService);

  public league: any = null;
  public currentView: 'general' | 'round' = 'general';
  public currentRoundIndex: number = -1;
  public hoverLeave = false;

  public daysOfWeek: string[] = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.leagueService.getLeagueDetails(id).subscribe({
        next: (data) => {
          this.league = data;
          this.cdr.detectChanges();
        },
        error: (err) => console.error('Fetch error:', err)
      });
    }
  }

  // LOGICA DE INSCRIPCIÓN
  isJoined(): boolean {
    const user = this.userService.currentUser();
    if (!user || !this.league) return false;
    // Comprueba si el ID de la liga está en el array del usuario
    return user.joined_leagues?.includes(this.league.id);
  }

joinLeague(): void {
  // 1. LOGIN DIRECTO A GOOGLE (Saltando Keycloak)
  if (!this.keycloak.authenticated) {
    this.keycloak.login({
      idpHint: 'google', // <--- Esto hace la magia
      redirectUri: window.location.href 
    });
    return;
  }

  const user = this.userService.currentUser();

  // 2. Si está autenticado pero el service aún no tiene datos de DB
  if (!user) {
    // En lugar de abrir el modal, forzamos un check por si acaso
    this.userService.checkRegistration();
    return;
  }

  // 3. Si tiene usuario pero NO está registrado en nuestra DB (nombre vacío)
  if (!user.uid) {
    this.userService.showOnboarding.set(true);
    return;
  }

  // 4. Proceso de inscripción normal
  this.http.patch(`${environment.apiUrl}/users/${user.uid}/join`, { 
    leagueId: this.league.id 
  }).subscribe({
    next: (updatedUser: any) => {
      this.userService.currentUser.set(updatedUser);
      this.lanzarConfeti();
    },
    error: (err) => console.error('Error al unirse:', err)
  });
}
  leaveLeague(): void {
    const user = this.userService.currentUser();
    if (!user) return;

    if (confirm(`¿Seguro que quieres desapuntarte de ${this.league.name}?`)) {
      this.http.patch(`${environment.apiUrl}/users/${user.uid}/leave`, { 
        leagueId: this.league.id 
      }).subscribe({
        next: (updatedUser: any) => {
          this.userService.currentUser.set(updatedUser);
          this.hoverLeave = false;
        },
        error: (err) => console.error('Error al desapuntarse:', err)
      });
    }
  }

  // NAVEGACIÓN Y TABLAS
  get selectedRound(): any | null {
    if (!this.league || this.currentView === 'general') return null;
    return this.league.rounds?.[this.currentRoundIndex] || null;
  }

  get displayedStandings(): any[] {
    if (!this.league || !this.league.rounds) return [];
    const totalsMap = new Map<string, number>();
    
    this.league.rounds.forEach((round: any) => {
      round.results?.forEach((res: any) => {
        const name = res.player_name || res.playerName;
        const points = Number(res.points) || 0;
        totalsMap.set(name, (totalsMap.get(name) || 0) + points);
      });
    });

    if (this.currentView === 'general') {
      return Array.from(totalsMap.entries())
        .map(([name, total]) => {
          const allResults = this.league.rounds
            .flatMap((r: any) => r.results || [])
            .filter((r: any) => (r.player_name || r.playerName) === name);
          return {
            playerName: name,
            deck: allResults[allResults.length - 1]?.deck || '---',
            points: total
          };
        })
        .sort((a, b) => b.points - a.points);
    }

    const currentRound = this.league.rounds[this.currentRoundIndex];
    if (!currentRound) return [];
    return (currentRound.results || []).map((res: any) => ({
      playerName: res.player_name || res.playerName,
      deck: res.deck,
      points: res.points,
      totalPoints: totalsMap.get(res.player_name || res.playerName) || 0
    }));
  }

  // HELPERS VISUALES
formatTime(time: string | null | undefined): string {
  // Si es null, undefined o un string vacío, salimos rápido
  if (!time || typeof time !== 'string') return '--:--';
  
  return time.split(':').slice(0, 2).join(':');
}

  nextView(): void {
    if (!this.league?.rounds?.length) return;
    if (this.currentView === 'general') {
      this.currentView = 'round';
      this.currentRoundIndex = 0;
    } else if (this.currentRoundIndex < this.league.rounds.length - 1) {
      this.currentRoundIndex++;
    } else {
      this.currentView = 'general';
      this.currentRoundIndex = -1;
    }
  }

  previousView(): void {
    if (!this.league?.rounds?.length) return;
    if (this.currentView === 'general') {
      this.currentView = 'round';
      this.currentRoundIndex = this.league.rounds.length - 1;
    } else if (this.currentRoundIndex > 0) {
      this.currentRoundIndex--;
    } else {
      this.currentView = 'general';
      this.currentRoundIndex = -1;
    }
  }

  getMapsUrl(): string {
    if (!this.league) return '#';
    const query = `${this.league.location}, ${this.league.city}`;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  }

  handleTilt(event: MouseEvent): void {
    const el = event.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty('--rx', `${y * -30}deg`);
    el.style.setProperty('--ry', `${x * 30}deg`);
    el.style.setProperty('--sx', `${50 - (x * 100)}%`);
    el.style.setProperty('--sy', `${50 - (y * 100)}%`);
  }

  resetTilt(event: MouseEvent): void {
    const el = event.currentTarget as HTMLElement;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--sx', '50%');
    el.style.setProperty('--sy', '50%');
  }
  private lanzarConfeti() {
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

    const interval: any = setInterval(() => {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      
      // Dos explosiones laterales para un efecto más épico
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
        colors: ['#ffea00', '#52b788', '#ffffff'] // Amarillo, Verde y Blanco
      });
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
        colors: ['#ffea00', '#52b788', '#ffffff']
      });
    }, 250);
  }
}
