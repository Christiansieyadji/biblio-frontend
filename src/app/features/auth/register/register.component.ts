import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-header">
          <div class="auth-icon">✨</div>
          <h1>Inscription</h1>
          <p>Rejoignez la bibliothèque</p>
        </div>
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label>Nom complet</label>
            <input type="text" formControlName="nom" placeholder="Votre nom" [class.error]="isInvalid('nom')">
            <span class="err-msg" *ngIf="isInvalid('nom')">Nom requis</span>
          </div>
          <div class="form-group">
            <label>Email</label>
            <input type="email" formControlName="email" placeholder="votre@email.com" [class.error]="isInvalid('email')">
            <span class="err-msg" *ngIf="isInvalid('email')">Email invalide</span>
          </div>
          <div class="form-group">
            <label>Mot de passe</label>
            <input type="password" formControlName="password" placeholder="Minimum 6 caractères" [class.error]="isInvalid('password')">
            <span class="err-msg" *ngIf="isInvalid('password')">6 caractères minimum</span>
          </div>
          <div class="error-banner" *ngIf="errorMsg">{{ errorMsg }}</div>
          <button type="submit" class="btn-submit" [disabled]="loading">
            {{ loading ? 'Inscription...' : "S'inscrire" }}
          </button>
        </form>
        <p class="auth-link">Déjà membre ? <a routerLink="/auth/login">Se connecter</a></p>
      </div>
    </div>
  `,
  styles: [`
    .auth-page { min-height: calc(100vh - 64px); display: flex; align-items: center; justify-content: center; padding: 2rem; background: var(--bg); }
    .auth-card { width: 100%; max-width: 400px; background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 2.5rem; box-shadow: 0 8px 32px rgba(0,0,0,0.12); }
    .auth-header { text-align: center; margin-bottom: 2rem; }
    .auth-icon { font-size: 2.5rem; margin-bottom: 0.75rem; }
    .auth-header h1 { font-family: 'Playfair Display', serif; font-size: 1.8rem; color: var(--text); margin: 0 0 0.25rem; }
    .auth-header p { color: var(--text-muted); font-size: 0.9rem; margin: 0; }
    .form-group { margin-bottom: 1.25rem; }
    label { display: block; font-size: 0.85rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase; letter-spacing: 0.5px; }
    input { width: 100%; padding: 0.7rem 1rem; background: var(--bg); border: 1.5px solid var(--border); border-radius: 8px; color: var(--text); font-size: 0.95rem; outline: none; transition: border-color 0.2s; box-sizing: border-box; }
    input:focus { border-color: var(--accent); }
    input.error { border-color: #e74c3c; }
    .err-msg { color: #e74c3c; font-size: 0.78rem; margin-top: 0.25rem; display: block; }
    .error-banner { background: rgba(231,76,60,0.1); border: 1px solid rgba(231,76,60,0.3); color: #e74c3c; padding: 0.7rem 1rem; border-radius: 8px; font-size: 0.85rem; margin-bottom: 1rem; }
    .btn-submit { width: 100%; padding: 0.8rem; background: var(--accent); color: white; border: none; border-radius: 8px; font-size: 1rem; font-weight: 600; cursor: pointer; transition: opacity 0.2s; margin-top: 0.5rem; }
    .btn-submit:hover { opacity: 0.9; }
    .btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }
    .auth-link { text-align: center; margin-top: 1.5rem; font-size: 0.9rem; color: var(--text-muted); }
    .auth-link a { color: var(--accent); text-decoration: none; font-weight: 600; }
  `]
})
export class RegisterComponent {
  form: FormGroup;
  loading = false;
  errorMsg = '';

  constructor(private fb: FormBuilder, private authService: AuthService, private router: Router) {
    this.form = this.fb.group({
      nom: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  isInvalid(field: string): boolean {
    const c = this.form.get(field);
    return !!(c?.invalid && c?.touched);
  }

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    this.errorMsg = '';
    this.authService.register(this.form.value).subscribe({
      next: () => { this.loading = false; this.router.navigate(['/books']); },
      error: (err) => { this.loading = false; this.errorMsg = err.error?.message || 'Erreur lors de l\'inscription'; }
    });
  }
}
