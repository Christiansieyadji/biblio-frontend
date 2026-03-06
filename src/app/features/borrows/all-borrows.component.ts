import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BorrowService } from '../../core/services/borrow.service';
import { BorrowResponse } from '../../shared/models/models';

@Component({
  selector: 'app-all-borrows',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h1>Tous les Emprunts</h1>
        <p class="subtitle">{{ borrows.length }} emprunt(s) au total</p>
      </div>
      <div class="table-card">
        <table>
          <thead>
            <tr>
              <th>Membre</th><th>Livre</th><th>Date emprunt</th>
              <th>Retour prévu</th><th>Statut</th><th>Pénalité</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let b of borrows" [class]="b.statut.toLowerCase()">
              <td>{{ b.userNom }}</td>
              <td>{{ b.bookTitre }}</td>
              <td>{{ b.dateEmprunt | date:'dd/MM/yyyy' }}</td>
              <td>{{ b.dateRetourPrevue | date:'dd/MM/yyyy' }}</td>
              <td><span class="status-badge" [class]="b.statut.toLowerCase()">{{ b.statut }}</span></td>
              <td [class.penalty]="b.penalite > 0">{{ b.penalite > 0 ? (b.penalite | number:'1.0-0') + ' FCFA' : '-' }}</td>
              <td>
                <button class="btn-action" *ngIf="b.statut !== 'RETOURNE'" (click)="retourner(b.id)">Retourner</button>
              </td>
            </tr>
          </tbody>
        </table>
        <div class="empty-state" *ngIf="borrows.length === 0"><p>Aucun emprunt</p></div>
      </div>
    </div>
  `,
  styles: [`
    .page-container { max-width: 1100px; margin: 0 auto; padding: 2rem; }
    h1 { font-family: 'Playfair Display', serif; font-size: 2rem; color: var(--text); margin: 0 0 0.25rem; }
    .subtitle { color: var(--text-muted); margin: 0 0 2rem; font-size: 0.9rem; }
    .table-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; }
    table { width: 100%; border-collapse: collapse; }
    thead { background: var(--bg); }
    th { padding: 1rem 1.25rem; text-align: left; font-size: 0.78rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; color: var(--text-muted); border-bottom: 1px solid var(--border); }
    td { padding: 1rem 1.25rem; border-bottom: 1px solid var(--border); color: var(--text); font-size: 0.9rem; }
    tr:last-child td { border-bottom: none; }
    tr.en_retard td:first-child { border-left: 3px solid #e74c3c; }
    .status-badge { font-size: 0.73rem; font-weight: 700; padding: 0.25rem 0.6rem; border-radius: 20px; text-transform: uppercase; }
    .en_cours { background: rgba(52,152,219,0.15); color: #3498db; }
    .retourne { background: rgba(46,213,115,0.15); color: #2ed573; }
    .en_retard { background: rgba(231,76,60,0.15); color: #e74c3c; }
    .penalty { color: #e74c3c; font-weight: 700; }
    .btn-action { padding: 0.3rem 0.75rem; background: #2ed573; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 0.8rem; font-weight: 600; }
    .empty-state { padding: 3rem; text-align: center; color: var(--text-muted); }
  `]
})
export class AllBorrowsComponent implements OnInit {
  borrows: BorrowResponse[] = [];

  constructor(private borrowService: BorrowService) {}

  ngOnInit() { this.borrowService.getAll().subscribe(b => this.borrows = b); }

  retourner(id: number) {
    this.borrowService.retourner(id).subscribe(updated => {
      const idx = this.borrows.findIndex(b => b.id === id);
      if (idx > -1) this.borrows[idx] = updated;
    });
  }
}
