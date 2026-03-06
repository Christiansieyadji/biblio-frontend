import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../../core/services/dashboard.service';
import { DashboardResponse } from '../../shared/models/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h1>Tableau de Bord</h1>
        <p class="subtitle">Vue d'ensemble de la bibliothèque</p>
      </div>

      <div class="stats-grid" *ngIf="data">
        <div class="stat-card books">
          <div class="stat-icon">📚</div>
          <div class="stat-content">
            <span class="stat-number">{{ data.totalLivres }}</span>
            <span class="stat-label">Livres au total</span>
          </div>
        </div>
        <div class="stat-card members">
          <div class="stat-icon">👥</div>
          <div class="stat-content">
            <span class="stat-number">{{ data.totalMembres }}</span>
            <span class="stat-label">Membres inscrits</span>
          </div>
        </div>
        <div class="stat-card borrows">
          <div class="stat-icon">📋</div>
          <div class="stat-content">
            <span class="stat-number">{{ data.empruntsEnCours }}</span>
            <span class="stat-label">Emprunts en cours</span>
          </div>
        </div>
        <div class="stat-card late" [class.alert]="data.empruntsEnRetard > 0">
          <div class="stat-icon">⚠️</div>
          <div class="stat-content">
            <span class="stat-number">{{ data.empruntsEnRetard }}</span>
            <span class="stat-label">Emprunts en retard</span>
          </div>
        </div>
      </div>

      <div class="dashboard-grid" *ngIf="data">
        <div class="panel">
          <h2>📌 Retardataires</h2>
          <div class="late-list">
            <div class="late-item" *ngFor="let b of data.retardataires">
              <div class="late-info">
                <strong>{{ b.userNom }}</strong>
                <span>{{ b.bookTitre }}</span>
              </div>
              <div class="late-meta">
                <span class="overdue-date">Dû le {{ b.dateRetourPrevue | date:'dd/MM/yyyy' }}</span>
                <span class="penalty" *ngIf="b.penalite > 0">{{ b.penalite | number:'1.0-0' }} FCFA</span>
              </div>
            </div>
            <p class="empty" *ngIf="data.retardataires.length === 0">✅ Aucun retard</p>
          </div>
        </div>

        <div class="panel">
          <h2>🏆 Livres les plus empruntés</h2>
          <div class="top-books">
            <div class="top-book" *ngFor="let book of data.livresPlusEmpruntes; let i = index" [routerLink]="['/books', book.id]">
              <span class="rank">{{ i + 1 }}</span>
              <span class="book-icon">📖</span>
              <div class="book-meta">
                <strong>{{ book.titre }}</strong>
                <span>{{ book.auteur }}</span>
              </div>
            </div>
            <p class="empty" *ngIf="data.livresPlusEmpruntes.length === 0">Aucune donnée</p>
          </div>
        </div>
      </div>

      <div class="quick-links">
        <a routerLink="/borrows/all" class="quick-link">📋 Tous les emprunts</a>
        <a routerLink="/admin/users" class="quick-link">👥 Gérer les membres</a>
        <a routerLink="/books" class="quick-link">📚 Catalogue</a>
        <a routerLink="/books/new" class="quick-link accent">+ Ajouter un livre</a>
      </div>
    </div>
  `,
  styles: [`
    .page-container { max-width: 1100px; margin: 0 auto; padding: 2rem; }
    h1 { font-family: 'Playfair Display', serif; font-size: 2rem; color: var(--text); margin: 0 0 0.25rem; }
    .subtitle { color: var(--text-muted); margin: 0 0 2rem; }
    .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.25rem; margin-bottom: 2rem; }
    .stat-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 1.5rem; display: flex; align-items: center; gap: 1.25rem; transition: transform 0.2s; }
    .stat-card:hover { transform: translateY(-2px); }
    .stat-card.alert { border-color: #e74c3c; background: rgba(231,76,60,0.05); }
    .stat-icon { font-size: 2.5rem; }
    .stat-number { display: block; font-size: 2rem; font-weight: 800; color: var(--text); line-height: 1; }
    .stat-label { font-size: 0.8rem; color: var(--text-muted); font-weight: 500; }
    .dashboard-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 2rem; }
    .panel { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 1.5rem; }
    .panel h2 { font-size: 1rem; font-weight: 700; color: var(--text); margin: 0 0 1.25rem; }
    .late-item { display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 0; border-bottom: 1px solid var(--border); }
    .late-item:last-child { border-bottom: none; }
    .late-info { display: flex; flex-direction: column; gap: 0.2rem; }
    .late-info strong { font-size: 0.9rem; color: var(--text); }
    .late-info span { font-size: 0.8rem; color: var(--text-muted); }
    .late-meta { display: flex; flex-direction: column; align-items: flex-end; gap: 0.2rem; }
    .overdue-date { font-size: 0.78rem; color: #e74c3c; font-weight: 600; }
    .penalty { font-size: 0.78rem; color: #e74c3c; font-weight: 700; }
    .top-book { display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 0; border-bottom: 1px solid var(--border); cursor: pointer; transition: color 0.2s; }
    .top-book:hover { color: var(--accent); }
    .top-book:last-child { border-bottom: none; }
    .rank { width: 24px; height: 24px; background: var(--accent); color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; font-weight: 700; flex-shrink: 0; }
    .book-icon { font-size: 1.5rem; }
    .book-meta strong { display: block; font-size: 0.9rem; color: var(--text); }
    .book-meta span { font-size: 0.78rem; color: var(--text-muted); }
    .empty { color: var(--text-muted); font-size: 0.9rem; text-align: center; padding: 1rem; }
    .quick-links { display: flex; gap: 1rem; flex-wrap: wrap; }
    .quick-link { padding: 0.6rem 1.25rem; background: var(--surface); border: 1px solid var(--border); border-radius: 8px; text-decoration: none; color: var(--text); font-size: 0.9rem; font-weight: 500; transition: all 0.2s; }
    .quick-link:hover { border-color: var(--accent); color: var(--accent); }
    .quick-link.accent { background: var(--accent); color: white; border-color: var(--accent); }
  `]
})
export class DashboardComponent implements OnInit {
  data: DashboardResponse | null = null;
  constructor(private dashboardService: DashboardService) {}
  ngOnInit() { this.dashboardService.getDashboard().subscribe(d => this.data = d); }
}
