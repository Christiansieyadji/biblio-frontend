import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BorrowService } from '../../core/services/borrow.service';
import { BorrowResponse } from '../../shared/models/models';

@Component({
  selector: 'app-my-borrows',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h1>Mes Emprunts</h1>
        <p class="subtitle">{{ borrows.length }} emprunt(s) au total</p>
      </div>
      <div class="loading" *ngIf="loading">Chargement...</div>
      <div class="borrows-list" *ngIf="!loading">
        <div class="borrow-card" *ngFor="let borrow of borrows" [class]="'status-' + borrow.statut.toLowerCase()">
          <div class="borrow-book">
            <span class="book-icon">📖</span>
            <div>
              <h3>{{ borrow.bookTitre }}</h3>
              <p class="borrow-dates">Emprunté le {{ borrow.dateEmprunt | date:'dd/MM/yyyy' }}</p>
            </div>
          </div>
          <div class="borrow-info">
            <div class="info-item">
              <span class="info-label">Retour prévu</span>
              <span class="info-value">{{ borrow.dateRetourPrevue | date:'dd/MM/yyyy' }}</span>
            </div>
            <div class="info-item" *ngIf="borrow.dateRetourReelle">
              <span class="info-label">Retourné le</span>
              <span class="info-value">{{ borrow.dateRetourReelle | date:'dd/MM/yyyy' }}</span>
            </div>
            <div class="info-item" *ngIf="borrow.penalite > 0">
              <span class="info-label">Pénalité</span>
              <span class="info-value penalty">{{ borrow.penalite | number:'1.0-0' }} FCFA</span>
            </div>
          </div>
          <div class="borrow-status">
            <span class="status-badge" [class]="borrow.statut.toLowerCase()">{{ borrow.statut }}</span>
            <div class="borrow-actions" *ngIf="borrow.statut !== 'RETOURNE'">
              <button class="btn-return" (click)="retourner(borrow.id)" *ngIf="borrow.statut !== 'RETOURNE'">Retourner</button>
              <button class="btn-extend" (click)="prolonger(borrow.id)" *ngIf="borrow.statut === 'EN_COURS'">+7 jours</button>
            </div>
          </div>
        </div>
        <div class="empty-state" *ngIf="borrows.length === 0"><span>📋</span><p>Aucun emprunt trouvé</p></div>
      </div>
    </div>
  `,
  styles: [`
    .page-container { max-width: 900px; margin: 0 auto; padding: 2rem; }
    .page-header { margin-bottom: 2rem; }
    h1 { font-family: 'Playfair Display', serif; font-size: 2rem; color: var(--text); margin: 0 0 0.25rem; }
    .subtitle { color: var(--text-muted); font-size: 0.9rem; margin: 0; }
    .loading { text-align: center; padding: 3rem; color: var(--text-muted); }
    .borrows-list { display: flex; flex-direction: column; gap: 1rem; }
    .borrow-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 1.5rem; display: grid; grid-template-columns: 1fr auto auto; align-items: center; gap: 1.5rem; transition: border-color 0.2s; }
    .borrow-card.status-en_retard { border-left: 3px solid #e74c3c; }
    .borrow-card.status-en_cours { border-left: 3px solid var(--accent); }
    .borrow-card.status-retourne { border-left: 3px solid #2ed573; opacity: 0.8; }
    .borrow-book { display: flex; align-items: center; gap: 1rem; }
    .book-icon { font-size: 2.5rem; }
    .borrow-book h3 { margin: 0 0 0.25rem; color: var(--text); font-size: 1rem; }
    .borrow-dates { margin: 0; color: var(--text-muted); font-size: 0.83rem; }
    .borrow-info { display: flex; gap: 1.5rem; }
    .info-item { display: flex; flex-direction: column; gap: 0.2rem; }
    .info-label { font-size: 0.72rem; font-weight: 600; color: var(--text-muted); text-transform: uppercase; }
    .info-value { font-size: 0.9rem; color: var(--text); font-weight: 600; }
    .penalty { color: #e74c3c; }
    .borrow-status { display: flex; flex-direction: column; align-items: flex-end; gap: 0.75rem; }
    .status-badge { font-size: 0.75rem; font-weight: 700; padding: 0.3rem 0.7rem; border-radius: 20px; text-transform: uppercase; letter-spacing: 0.5px; }
    .en_cours { background: rgba(52,152,219,0.15); color: #3498db; }
    .retourne { background: rgba(46,213,115,0.15); color: #2ed573; }
    .en_retard { background: rgba(231,76,60,0.15); color: #e74c3c; }
    .borrow-actions { display: flex; gap: 0.5rem; }
    .btn-return, .btn-extend { padding: 0.4rem 0.9rem; border-radius: 6px; font-size: 0.82rem; font-weight: 600; cursor: pointer; transition: all 0.2s; }
    .btn-return { background: #2ed573; color: white; border: none; }
    .btn-extend { background: transparent; border: 1.5px solid var(--accent); color: var(--accent); }
    .empty-state { text-align: center; padding: 4rem; color: var(--text-muted); }
    .empty-state span { font-size: 3rem; display: block; margin-bottom: 1rem; }
  `]
})
export class MyBorrowsComponent implements OnInit {
  borrows: BorrowResponse[] = [];
  loading = false;

  constructor(private borrowService: BorrowService) {}

  ngOnInit() {
    this.loading = true;
    this.borrowService.getMesEmprunts().subscribe({ next: b => { this.borrows = b; this.loading = false; }, error: () => this.loading = false });
  }

  retourner(id: number) {
    this.borrowService.retourner(id).subscribe(updated => {
      const idx = this.borrows.findIndex(b => b.id === id);
      if (idx > -1) this.borrows[idx] = updated;
    });
  }

  prolonger(id: number) {
    this.borrowService.prolonger(id).subscribe(updated => {
      const idx = this.borrows.findIndex(b => b.id === id);
      if (idx > -1) this.borrows[idx] = updated;
    });
  }
}
