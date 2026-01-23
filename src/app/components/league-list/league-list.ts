import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { LeagueService } from '../../services/league-service';

@Component({
  selector: 'app-league-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './league-list.html',
  styleUrl: './league-list.css'
})
export class LeagueListComponent implements OnInit {
  private router = inject(Router);
  private leagueService = inject(LeagueService);
  private cdr = inject(ChangeDetectorRef);
  
  // Initialize as an empty array
  leagues: any[] = [];

  ngOnInit(): void {
    this.leagueService.getLeaguesList().subscribe({
      next: (data) => {
        console.log('✅ 1. Data arrived in Component:', data);
        
        // Ensure we are dealing with an array
        this.leagues = Array.isArray(data) ? data : [data];
        
        console.log('✅ 2. Leagues variable is now:', this.leagues);
        
        // FORCED RE-RENDER
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('❌ 3. Error in component:', err);
      }
    });
  }

  goToDetails(id: number): void {
    this.router.navigate(['/league', id]);
  }
}