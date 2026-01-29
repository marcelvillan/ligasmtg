import { Routes } from '@angular/router';
import { LeagueListComponent } from './components/league-list/league-list';
import { LeagueDetailComponent } from './components/league-detail/league-detail';
import { canActivateAuth } from '../app/guards/auth.guards'; // El que acabamos de crear
import { PrivacyPolicyComponent } from './privacy-policy/privacy-policy';

export const routes: Routes = [
  { 
    path: '', 
    component: LeagueListComponent,
    title: 'LigasMTG - Home' 
  },
  { 
    path: 'league/:id', 
    component: LeagueDetailComponent
  },
  {
    path: 'admin/create-league',
    loadComponent: () => import('./components/admin/league-form/league-form').then(m => m.LeagueForm),
    canActivate: [canActivateAuth],
    data: { role: 'admin-liga' } // Solo tú puedes crear ligas
  },
  { path: 'privacy', component: PrivacyPolicyComponent },
  {
    path: 'forbidden',
    loadComponent: () => import('./components/forbidden/forbidden').then(m => m.Forbidden),
    title: 'Access Denied'
  }
];