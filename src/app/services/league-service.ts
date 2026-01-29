import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { League, LeagueDetail } from '../models/league-model';
import { Observable, tap, catchError, throwError } from 'rxjs';

import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class LeagueService {
  private http = inject(HttpClient);
  // Cambia esta URL si tu servidor de Node usa otro puerto
  private apiUrl = environment.apiUrl+'/leagues';

  // Obtiene la lista simplificada para el Grid (Home Page)
getLeaguesList(): Observable<League[]> {
  console.log('🚀 Llamando a:', this.apiUrl);
  return this.http.get<League[]>(this.apiUrl).pipe(
    tap(data => console.log('📥 Datos recibidos del servidor:', data)),
    catchError(error => {
      console.error('❌ Error en la llamada al servidor:', error);
      return throwError(() => error);
    })
  );
}
  // Obtiene el detalle completo (incluyendo rounds y results) de Postgres
  getLeagueDetails(id: number): Observable<LeagueDetail> {
    console.log('Fetching Details from DB for ID:', id);
    return this.http.get<LeagueDetail>(`${this.apiUrl}/${id}`);
  }
}