import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BorrowService } from '../../../core/services/borrow.service';
import { Borrow } from '../../../core/models/borrow.model';

@Component({
  selector: 'app-borrow-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Gestion des Emprunts</h1>
        <div class="filters">
          <button class="filter-btn" [class.active]="filter === 'all'" (click)="setFilter('all')">Tous ({{ all.length }})</button>
          <button class="filter-btn" [class.active]="filter === 'EN_COURS'" (click)="setFilter('EN_COURS')">En cours</button>
          <button class="filter-btn" [class.active]="filter === 'EN_RETARD'" (click)="setFilter('EN_RETARD')">En retard</button>
          <button class="filter-btn" [class.active]="filter === 'RETOURNE'" (click)="setFilter('RETOURNE')">Retournés</button>
        </div>
      </div>
      <div class="loading" *ngIf="loading"><div class="spinner"></div></div>
      <table class="table" *ngIf="!loading">
        <thead>
          <tr><th>Livre</th><th>Membre</th><th>Emprunté le</th><th>Retour prévu</th><th>Statut</th><th>Pénalité</th><th>Actions</th></tr>
        </thead>
        <tbody>
          <tr *ngFor="let b of filtered" [class]="'row-' + b.statut.toLowerCase()">
            <td class="book-cell">📚 {{ b.bookTitre }}</td>
            <td>{{ b.userNom }}</td>
            <td>{{ b.dateEmprunt | date:'dd/MM/yyyy' }}</td>
            <td [class.overdue]="isOverdue(b)">{{ b.dateRetourPrevue | date:'dd/MM/yyyy' }}</td>
            <td><span class="badge" [class]="b.statut.toLowerCase()">{{ getLabel(b.statut) }}</span></td>
            <td [class.has-penalty]="b.penalite > 0">{{ b.penalite > 0 ? (b.penalite | number:'1.0-0') + ' FCFA' : '—' }}</td>
            <td>
              <button *ngIf="b.statut === 'EN_COURS'" (click)="retourner(b.id)" class="action-btn return">Retourner</button>
            </td>
          </tr>
          <tr *ngIf="filtered.length === 0"><td colspan="7" class="empty">Aucun emprunt</td></tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .page { padding: 2rem; max-width: 1300px; margin: 0 auto; }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; flex-wrap: wrap; gap: 1rem; }
    .page-header h1 { font-family: 'Playfair Display', serif; font-size: 2rem; color: var(--text-primary); margin: 0; }
    .filters { display: flex; gap: 0.5rem; }
    .filter-btn { padding: 0.4rem 1rem; border-radius: 20px; border: 1.5px solid var(--border); background: transparent; color: var(--text-secondary); font-size: 0.82rem; cursor: pointer; transition: all 0.2s; }
    .filter-btn.active { background: var(--accent); color: white; border-color: var(--accent); }
    .loading { display: flex; justify-content: center; padding: 4rem; }
    .spinner { width: 40px; height: 40px; border: 3px solid var(--border); border-top-color: var(--accent); border-radius: 50%; animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .table { width: 100%; border-collapse: collapse; background: var(--surface); border-radius: 12px; overflow: hidden; border: 1px solid var(--border); }
    .table th { padding: 1rem; text-align: left; font-size: 0.8rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: var(--text-secondary); background: var(--bg-secondary); border-bottom: 1px solid var(--border); }
    .table td { padding: 1rem; font-size: 0.88rem; color: var(--text-primary); border-bottom: 1px solid var(--border); }
    .row-en_retard { background: #fff5f5; }
    .book-cell { font-weight: 600; }
    .overdue { color: #ef4444; font-weight: 600; }
    .has-penalty { color: #ef4444; font-weight: 600; }
    .badge { padding: 3px 10px; border-radius: 12px; font-size: 0.75rem; font-weight: 700; }
    .badge.en_cours { background: #dbeafe; color: #2563eb; }
    .badge.retourne { background: #dcfce7; color: #16a34a; }
    .badge.en_retard { background: #fee2e2; color: #dc2626; }
    .action-btn { padding: 4px 12px; border: none; border-radius: 6px; font-size: 0.78rem; font-weight: 600; cursor: pointer; }
    .action-btn.return { background: #dcfce7; color: #16a34a; }
    .empty { text-align: center; color: var(--text-secondary); padding: 2rem; }
  `]
})
export class BorrowListComponent implements OnInit {
  all: Borrow[] = [];
  filtered: Borrow[] = [];
  filter = 'all';
  loading = true;

  constructor(private borrowService: BorrowService) {}

  ngOnInit(): void {
    this.borrowService.getAll().subscribe({ next: (b) => { this.all = b; this.filtered = b; this.loading = false; }, error: () => this.loading = false });
  }

  setFilter(f: string): void {
    this.filter = f;
    this.filtered = f === 'all' ? this.all : this.all.filter(b => b.statut === f);
  }

  retourner(id: number): void {
    this.borrowService.retourner(id).subscribe({ next: () => { const b = this.all.find(x => x.id === id); if (b) b.statut = 'RETOURNE'; this.setFilter(this.filter); } });
  }

  isOverdue(b: Borrow): boolean { return b.statut === 'EN_RETARD' || (b.statut === 'EN_COURS' && new Date(b.dateRetourPrevue) < new Date()); }
  getLabel(s: string): string { return s === 'EN_COURS' ? 'En cours' : s === 'RETOURNE' ? 'Retourné' : 'En retard'; }
}
