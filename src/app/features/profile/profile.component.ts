import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UserService } from '../../core/services/user.service';
import { UserResponse } from '../../shared/models/models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="page-container">
      <h1>Mon Profil</h1>
      <div class="profile-grid" *ngIf="user">
        <div class="profile-card">
          <div class="avatar">{{ user.nom[0].toUpperCase() }}</div>
          <h2>{{ user.nom }}</h2>
          <p class="email">{{ user.email }}</p>
          <span class="role-badge" [class.admin]="user.role === 'ADMIN'">{{ user.role }}</span>
          <p class="joined">Membre depuis {{ user.dateInscription | date:'MMMM yyyy' }}</p>
        </div>
        <div class="edit-card">
          <h2>Modifier mes informations</h2>
          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <div class="form-group">
              <label>Nom complet</label>
              <input type="text" formControlName="nom">
            </div>
            <div class="form-group">
              <label>Nouveau mot de passe (optionnel)</label>
              <input type="password" formControlName="password" placeholder="Laisser vide pour ne pas changer">
            </div>
            <div class="success-msg" *ngIf="successMsg">{{ successMsg }}</div>
            <div class="error-msg" *ngIf="errorMsg">{{ errorMsg }}</div>
            <button type="submit" [disabled]="loading">{{ loading ? 'Enregistrement...' : 'Enregistrer' }}</button>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-container { max-width: 800px; margin: 0 auto; padding: 2rem; }
    h1 { font-family: 'Playfair Display', serif; font-size: 2rem; color: var(--text); margin: 0 0 2rem; }
    .profile-grid { display: grid; grid-template-columns: 280px 1fr; gap: 2rem; }
    .profile-card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 2rem; text-align: center; }
    .avatar { width: 80px; height: 80px; background: var(--accent); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 2rem; font-weight: 700; color: white; margin: 0 auto 1rem; }
    .profile-card h2 { font-size: 1.2rem; color: var(--text); margin: 0 0 0.25rem; }
    .email { color: var(--text-muted); font-size: 0.9rem; margin: 0 0 0.75rem; }
    .role-badge { display: inline-block; font-size: 0.75rem; font-weight: 700; padding: 0.25rem 0.75rem; border-radius: 20px; background: var(--text-muted); color: white; text-transform: uppercase; }
    .role-badge.admin { background: var(--accent); }
    .joined { color: var(--text-muted); font-size: 0.82rem; margin-top: 1rem; }
    .edit-card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 2rem; }
    .edit-card h2 { font-family: 'Playfair Display', serif; font-size: 1.2rem; color: var(--text); margin: 0 0 1.5rem; }
    .form-group { margin-bottom: 1.25rem; }
    label { display: block; font-size: 0.82rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase; }
    input { width: 100%; padding: 0.7rem 1rem; background: var(--bg); border: 1.5px solid var(--border); border-radius: 8px; color: var(--text); font-size: 0.95rem; outline: none; box-sizing: border-box; }
    input:focus { border-color: var(--accent); }
    button { padding: 0.7rem 1.5rem; background: var(--accent); color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; }
    button:disabled { opacity: 0.6; cursor: not-allowed; }
    .success-msg { color: #2ed573; font-size: 0.85rem; margin-bottom: 0.75rem; background: rgba(46,213,115,0.1); padding: 0.5rem; border-radius: 6px; }
    .error-msg { color: #e74c3c; font-size: 0.85rem; margin-bottom: 0.75rem; }
  `]
})
export class ProfileComponent implements OnInit {
  user: UserResponse | null = null;
  form: FormGroup;
  loading = false;
  successMsg = '';
  errorMsg = '';

  constructor(private userService: UserService, private fb: FormBuilder) {
    this.form = this.fb.group({ nom: ['', Validators.required], password: [''] });
  }

  ngOnInit() {
    this.userService.getMe().subscribe(u => { this.user = u; this.form.patchValue({ nom: u.nom }); });
  }

  onSubmit() {
    if (this.form.invalid) return;
    this.loading = true;
    const req: any = { nom: this.form.value.nom };
    if (this.form.value.password) req.password = this.form.value.password;
    this.userService.updateMe(req).subscribe({
      next: (u) => { this.loading = false; this.user = u; this.successMsg = 'Profil mis à jour !'; setTimeout(() => this.successMsg = '', 3000); },
      error: () => { this.loading = false; this.errorMsg = 'Erreur lors de la mise à jour'; }
    });
  }
}
