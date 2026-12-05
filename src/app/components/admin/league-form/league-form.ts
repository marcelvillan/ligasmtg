import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-league-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './league-form.html',
  styleUrl: './league-form.css',
})
export class LeagueForm implements OnInit {
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  leagueForm: FormGroup;
  isEditMode = false;
  leagueId?: string;

  constructor() {
    // Definimos el formulario con los mismos nombres que en la BD
    this.leagueForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      format: ['Modern', Validators.required],
      store: ['', Validators.required],
      location: ['', Validators.required],
      city: ['', Validators.required],
      maps_url: [''],
      announcement: ['']
    });
  }

  ngOnInit() {
    // Detectamos si venimos de una ruta de edición (con :id)
    this.leagueId = this.route.snapshot.params['id'];
    if (this.leagueId) {
      this.isEditMode = true;
      this.loadLeagueData();
    }
  }

  loadLeagueData() {
    this.http.get<any>(`${environment.apiUrl}/leagues/${this.leagueId}`)
      .subscribe({
        next: (data) => {
          // Usamos patchValue para rellenar solo los campos que coincidan
          this.leagueForm.patchValue(data);
        },
        error: (err) => {
          console.error('Error cargando la liga:', err);
          this.router.navigate(['/']); // Si no existe, volvemos a casa
        }
      });
  }

  onSubmit() {
    if (this.leagueForm.invalid) return;

    const url = this.isEditMode 
      ? `${environment.apiUrl}/leagues/${this.leagueId}` 
      : `${environment.apiUrl}/leagues`;
    
    // Si es edición usamos PUT, si es nueva usamos POST
    const request$ = this.isEditMode 
      ? this.http.put(url, this.leagueForm.value)
      : this.http.post(url, this.leagueForm.value);

    request$.subscribe({
      next: () => {
        console.log('¡Liga guardada con éxito!');
        this.router.navigate(['/']);
      },
      error: (err) => console.error('Error al guardar:', err)
    });
  }

  // El método que faltaba para volver atrás sin guardar
  onCancel() {
    if (this.isEditMode) {
      this.router.navigate(['/league', this.leagueId]);
    } else {
      this.router.navigate(['/']);
    }
  }
}