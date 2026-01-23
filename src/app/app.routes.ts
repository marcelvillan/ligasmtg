import { Routes } from '@angular/router';
import { LeagueListComponent } from './components/league-list/league-list';
import { LeagueDetailComponent } from './components/league-detail/league-detail';

export const routes: Routes = [
  { 
    path: '', 
    component: LeagueListComponent,
    title: 'LigasMTG - Home' 
  },
  { path: 'league/:id', component: LeagueDetailComponent },
];