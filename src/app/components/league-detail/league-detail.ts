import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LeagueService } from '../../services/league-service';
import { LeagueDetail, LeagueRound, RoundResult } from '../../models/league-model';
import { CalendarComponent } from '../calendar/calendar';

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

  public league: any = null;
  public currentView: 'general' | 'round' = 'general';
  public currentRoundIndex: number = -1;

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.leagueService.getLeagueDetails(id).subscribe({
        next: (data) => {
          this.league = data;
          this.cdr.detectChanges();
          console.log(data)
        },
        error: (err) => console.error('Fetch error:', err)
      });
    }
  }

  public daysOfWeek: string[] = [
  'Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'
];

// Función para limpiar el tiempo (quitar segundos)
formatTime(time: string | undefined): string {
  if (!time) return '--:--';
  // Si viene como "18:00:00", nos quedamos con "18:00"
  return time.split(':').slice(0, 2).join(':');
}

  // RE-AÑADIDO: Getter para que el HTML no de error en la línea 78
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
}