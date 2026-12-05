import { Routes } from '@angular/router';
import { LeagueListComponent } from './components/league-list/league-list';
import { LeagueDetailComponent } from './components/league-detail/league-detail';
import { canActivateAuth } from '../app/guards/auth.guards';
import { PrivacyPolicyComponent } from './privacy-policy/privacy-policy';

export const routes: Routes = [
  {
    path: 'forbidden',
    loadComponent: () => import('./components/forbidden/forbidden').then(m => m.Forbidden),
    title: 'Access Denied'
  },
  { 
    path: '', 
    component: LeagueListComponent,
    title: 'LigasMTG - Home' 
  },
  { 
    path: 'league/:id', 
    component: LeagueDetailComponent
  },
  // Cambiamos 'admin/league/:id' por 'admin/:id' para que coincida con tu URL
  {
    path: 'admin/:id', 
    loadComponent: () => import('./components/admin/league-form/league-form').then(m => m.LeagueForm),
    canActivate: [canActivateAuth],
    data: { role: 'admin-liga' }
  },
  {
    path: 'admin/create',
    loadComponent: () => import('./components/admin/league-form/league-form').then(m => m.LeagueForm),
    canActivate: [canActivateAuth],
    data: { role: 'admin-liga' }
  },
  { path: 'privacy', component: PrivacyPolicyComponent },

  // Este es el que te está mandando al Home si la ruta no coincide exactamente
  { path: '**', redirectTo: '' }
];