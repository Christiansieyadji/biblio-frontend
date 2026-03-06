import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BorrowService } from '../../../core/services/borrow.service';
import { Borrow } from '../../../core/models/borrow.model';

@Component({
  selector: 'app-my-borrows',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Mes Emprunts</h1>
        <span class="count-badge">{{ borrows.length }} emprunt(s)</span>
      </div>
      <div class="loading" *ngIf="loading"><div class="spinner"></div></div>
      <div class="borrows-list" *ngIf="!loading">
        <div class="borrow-card" *ngFor="let b of borrows" [class]="'status-' + b.statut.toLowerCase()">
          <div class="borrow-left">
            <span class="book-icon">📚</span>
            <div>
              <h3>{{ b.bookTitre }}</h3>
              <div class="dates">
                <span>Emprunté le {{ b.dateEmprunt | date:'dd/MM/yyyy' }}</span>
                <span>·</span>
                <span>Retour prévu : {{ b.dateRetourPrevue | date:'dd/MM/yyyy' }}</span>
                <span *ngIf="b.dateRetourReelle">· Retourné le {{ b.dateRetourReelle | date:'dd/MM/yyyy' }}</span>
              </div>
              <div class="penalite" *ngIf="b.penalite > 0">⚠️ Pénalité : {{ b.penalite | number:'1.0-0' }} FCFA</div>
            </div>
          </div>
          <div class="borrow-right">
            <span class="status-badge" [class]="b.statut.toLowerCase()">{{ getStatutLabel(b.statut) }}</span>
            <div class="actions" *ngIf="b.statut === 'EN_COURS'">
              <button (click)="retourner(b.id)" [disabled]="actionLoading === b.id" class="btn-return">Retourner</button>
              <button (click)="prolonger(b.id)" [disabled]="actionLoading === b.id" class="btn-extend">+7 jours</button>
            </div>
          </div>
        </div>
        <div class="empty" *ngIf="borrows.length === 0">
          <span>📭</span><p>Aucun emprunt pour le moment</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 2rem; max-width: 900px; margin: 0 auto; }
    .page-header { display: flex; align-items: center; gap: 1rem; margin-bottom: 2rem; }
    .page-header h1 { font-family: 'Playfair Display', serif; font-size: 2rem; color: var(--text-primary); margin: 0; }
    .count-badge { background: var(--accent-soft); color: var(--accent); padding: 4px 12px; border-radius: 20px; font-size: 0.85rem; font-weight: 600; }
    .loading { display: flex; justify-content: center; padding: 4rem; }
    .spinner { width: 40px; height: 40px; border: 3px solid var(--border); border-top-color: var(--accent); border-radius: 50%; animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .borrows-list { display: flex; flex-direction: column; gap: 1rem; }
    .borrow-card { background: var(--surface); border-radius: 12px; border: 1px solid var(--border); padding: 1.2rem 1.5rem; display: flex; justify-content: space-between; align-items: center; transition: box-shadow 0.2s; }
    .borrow-card:hover { box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
    .borrow-card.status-en_retard { border-left: 4px solid #ef4444; }
    .borrow-card.status-en_cours { border-left: 4px solid var(--accent); }
    .borrow-card.status-retourne { border-left: 4px solid #22c55e; opacity: 0.8; }
    .borrow-left { display: flex; gap: 1.2rem; align-items: flex-start; }
    .book-icon { font-size: 2rem; }
    .borrow-left h3 { margin: 0 0 0.4rem; font-size: 1rem; font-weight: 700; color: var(--text-primary); }
    .dates { display: flex; gap: 0.5rem; flex-wrap: wrap; font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 0.3rem; }
    .penalite { font-size: 0.82rem; color: #ef4444; font-weight: 600; }
    .borrow-right { display: flex; flex-direction: column; align-items: flex-end; gap: 0.8rem; }
    .status-badge { padding: 4px 12px; border-radius: 20px; font-size: 0.78rem; font-weight: 700; text-transform: uppercase; }
    .status-badge.en_cours { background: #dbeafe; color: #2563eb; }
    .status-badge.retourne { background: #dcfce7; color: #16a34a; }
    .status-badge.en_retard { background: #fee2e2; color: #dc2626; }
    .actions { display: flex; gap: 0.5rem; }
    .btn-return { padding: 0.4rem 0.9rem; background: #dcfce7; color: #16a34a; border: none; border-radius: 6px; font-size: 0.8rem; font-weight: 600; cursor: pointer; }
    .btn-extend { padding: 0.4rem 0.9rem; background: #dbeafe; color: #2563eb; border: none; border-radius: 6px; font-size: 0.8rem; font-weight: 600; cursor: pointer; }
    .empty { text-align: center; padding: 4rem; color: var(--text-secondary); }
    .empty span { font-size: 3rem; display: block; margin-bottom: 1rem; }
  `]
})
export class MyBorrowsComponent implements OnInit {
  borrows: Borrow[] = [];
  loading = true;
  actionLoading: number | null = null;

  constructor(private borrowService: BorrowService) {}

  ngOnInit(): void {
    this.loadBorrows();
  }

  loadBorrows(): void {
    this.borrowService.getMesEmprunts().subscribe({ next: (b) => { this.borrows = b; this.loading = false; }, error: () => this.loading = false });
  }

  retourner(id: number): void {
    this.actionLoading = id;
    this.borrowService.retourner(id).subscribe({ next: () => { this.actionLoading = null; this.loadBorrows(); }, error: () => this.actionLoading = null });
  }

  prolonger(id: number): void {
    this.actionLoading = id;
    this.borrowService.prolonger(id).subscribe({ next: () => { this.actionLoading = null; this.loadBorrows(); }, error: () => this.actionLoading = null });
  }

  getStatutLabel(s: string): string { return s === 'EN_COURS' ? 'En cours' : s === 'RETOURNE' ? 'Retourné' : 'En retard'; }
}
