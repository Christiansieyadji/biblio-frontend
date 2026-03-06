import { Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { AuthResponse } from '../../models/models';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar">
      <div class="nav-brand">
        <span class="brand-icon">📚</span>
        <span class="brand-text">BIBLIO</span>
      </div>
      <div class="nav-links">
        <a routerLink="/books" routerLinkActive="active">Catalogue</a>
        <ng-container *ngIf="currentUser">
          <a routerLink="/borrows" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">Mes Emprunts</a>
          <a *ngIf="isAdmin" routerLink="/borrows/all" routerLinkActive="active">Tous les Emprunts</a>
          <a *ngIf="isAdmin" routerLink="/admin/users" routerLinkActive="active">Membres</a>
          <a *ngIf="isAdmin" routerLink="/dashboard" routerLinkActive="active">Dashboard</a>
        </ng-container>
      </div>
      <div class="nav-user">
        <ng-container *ngIf="currentUser; else guestLinks">
          <a routerLink="/profile" class="user-chip">
            <span class="user-avatar">{{ currentUser.nom[0].toUpperCase() }}</span>
            <span>{{ currentUser.nom }}</span>
            <span class="role-badge" [class.admin]="isAdmin">{{ currentUser.role }}</span>
          </a>
          <button class="btn-logout" (click)="logout()">Déconnexion</button>
        </ng-container>
        <ng-template #guestLinks>
          <a routerLink="/auth/login" class="btn-login">Connexion</a>
          <a routerLink="/auth/register" class="btn-register">S'inscrire</a>
        </ng-template>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      display: flex; align-items: center; justify-content: space-between;
      padding: 0 2rem; height: 64px; background: var(--bg-nav);
      border-bottom: 1px solid var(--border); position: fixed; top: 0; left: 0; right: 0; z-index: 100;
      backdrop-filter: blur(12px);
    }
    .nav-brand { display: flex; align-items: center; gap: 0.5rem; cursor: default; }
    .brand-icon { font-size: 1.5rem; }
    .brand-text { font-family: 'Playfair Display', serif; font-size: 1.4rem; font-weight: 700; color: var(--accent); letter-spacing: 2px; }
    .nav-links { display: flex; gap: 0.25rem; }
    .nav-links a { padding: 0.4rem 0.9rem; border-radius: 6px; text-decoration: none; color: var(--text-muted); font-size: 0.9rem; font-weight: 500; transition: all 0.2s; }
    .nav-links a:hover, .nav-links a.active { background: var(--accent-soft); color: var(--accent); }
    .nav-user { display: flex; align-items: center; gap: 0.75rem; }
    .user-chip { display: flex; align-items: center; gap: 0.5rem; padding: 0.3rem 0.75rem; background: var(--surface); border-radius: 20px; text-decoration: none; color: var(--text); font-size: 0.85rem; border: 1px solid var(--border); transition: all 0.2s; }
    .user-chip:hover { border-color: var(--accent); }
    .user-avatar { width: 26px; height: 26px; background: var(--accent); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 0.75rem; font-weight: 700; }
    .role-badge { font-size: 0.7rem; padding: 0.1rem 0.4rem; border-radius: 4px; background: var(--text-muted); color: white; font-weight: 600; }
    .role-badge.admin { background: var(--accent); }
    .btn-logout { padding: 0.35rem 0.9rem; border: 1px solid var(--border); border-radius: 6px; background: transparent; color: var(--text-muted); cursor: pointer; font-size: 0.85rem; transition: all 0.2s; }
    .btn-logout:hover { border-color: #e74c3c; color: #e74c3c; }
    .btn-login { padding: 0.35rem 0.9rem; border-radius: 6px; text-decoration: none; color: var(--text); font-size: 0.85rem; border: 1px solid var(--border); transition: all 0.2s; }
    .btn-login:hover { border-color: var(--accent); color: var(--accent); }
    .btn-register { padding: 0.35rem 0.9rem; background: var(--accent); color: white; border-radius: 6px; text-decoration: none; font-size: 0.85rem; font-weight: 500; border: none; transition: opacity 0.2s; }
    .btn-register:hover { opacity: 0.9; }
  `]
})
export class NavbarComponent implements OnInit {
  currentUser: AuthResponse | null = null;
  isAdmin = false;

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      this.isAdmin = this.authService.isAdmin();
    });
  }

  logout() { this.authService.logout(); }
}
