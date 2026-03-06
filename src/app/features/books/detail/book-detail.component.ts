import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BookService } from '../../../core/services/book.service';
import { BorrowService } from '../../../core/services/borrow.service';
import { AuthService } from '../../../core/services/auth.service';
import { BookResponse } from '../../../shared/models/models';

@Component({
  selector: 'app-book-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  template: `
    <div class="page-container" *ngIf="book">
      <a routerLink="/books" class="back-link">← Retour au catalogue</a>
      <div class="detail-card">
        <div class="detail-cover">
          <span class="big-emoji">📖</span>
          <span class="category-badge" *ngIf="book.categorie">{{ book.categorie }}</span>
        </div>
        <div class="detail-info">
          <h1>{{ book.titre }}</h1>
          <p class="author">par {{ book.auteur }}</p>
          <p class="isbn" *ngIf="book.isbn">ISBN: {{ book.isbn }}</p>
          <p class="description" *ngIf="book.description">{{ book.description }}</p>
          <div class="stats-row">
            <div class="stat"><span class="stat-label">Quantité</span><span class="stat-value">{{ book.quantite }}</span></div>
            <div class="stat">
              <span class="stat-label">Statut</span>
              <span class="stat-value availability" [class.available]="book.disponible" [class.unavailable]="!book.disponible">
                {{ book.disponible ? 'Disponible' : 'Indisponible' }}
              </span>
            </div>
          </div>

          <div class="action-zone" *ngIf="isLoggedIn && book.disponible && !isAdmin">
            <h3>Emprunter ce livre</h3>
            <form [formGroup]="borrowForm" (ngSubmit)="emprunter()">
              <div class="form-group">
                <label>Date de retour prévue</label>
                <input type="date" formControlName="dateRetourPrevue" [min]="minDate">
              </div>
              <div class="success-msg" *ngIf="successMsg">{{ successMsg }}</div>
              <div class="error-msg" *ngIf="errorMsg">{{ errorMsg }}</div>
              <button type="submit" class="btn-borrow" [disabled]="loading">
                {{ loading ? 'En cours...' : 'Emprunter' }}
              </button>
            </form>
          </div>

          <div class="admin-actions" *ngIf="isAdmin">
            <a [routerLink]="['/books', book.id, 'edit']" class="btn-edit">✏️ Modifier</a>
            <button class="btn-delete" (click)="deleteBook()">🗑️ Supprimer</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-container { max-width: 900px; margin: 0 auto; padding: 2rem; }
    .back-link { color: var(--text-muted); text-decoration: none; font-size: 0.9rem; display: inline-block; margin-bottom: 1.5rem; }
    .back-link:hover { color: var(--accent); }
    .detail-card { display: grid; grid-template-columns: 280px 1fr; gap: 2.5rem; background: var(--surface); border: 1px solid var(--border); border-radius: 16px; overflow: hidden; }
    .detail-cover { background: var(--accent-soft); display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 3rem 2rem; position: relative; }
    .big-emoji { font-size: 5rem; }
    .category-badge { margin-top: 1rem; font-size: 0.8rem; background: var(--accent); color: white; padding: 0.3rem 0.75rem; border-radius: 20px; font-weight: 600; }
    .detail-info { padding: 2rem 2rem 2rem 0; }
    h1 { font-family: 'Playfair Display', serif; font-size: 1.8rem; color: var(--text); margin: 0 0 0.5rem; }
    .author { color: var(--text-muted); font-size: 1rem; margin: 0 0 0.5rem; }
    .isbn { color: var(--text-muted); font-size: 0.85rem; margin: 0 0 1rem; }
    .description { color: var(--text); line-height: 1.6; margin-bottom: 1.5rem; }
    .stats-row { display: flex; gap: 2rem; margin-bottom: 2rem; }
    .stat { display: flex; flex-direction: column; gap: 0.25rem; }
    .stat-label { font-size: 0.75rem; font-weight: 600; text-transform: uppercase; color: var(--text-muted); letter-spacing: 0.5px; }
    .stat-value { font-size: 1rem; font-weight: 700; color: var(--text); }
    .availability.available { color: #2ed573; }
    .availability.unavailable { color: #e74c3c; }
    .action-zone { background: var(--bg); border: 1px solid var(--border); border-radius: 12px; padding: 1.5rem; }
    .action-zone h3 { margin: 0 0 1rem; font-size: 1rem; color: var(--text); }
    .form-group { margin-bottom: 1rem; }
    label { display: block; font-size: 0.82rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase; }
    input[type=date] { width: 100%; padding: 0.65rem 1rem; background: var(--surface); border: 1.5px solid var(--border); border-radius: 8px; color: var(--text); font-size: 0.95rem; outline: none; box-sizing: border-box; }
    .btn-borrow { padding: 0.7rem 1.5rem; background: var(--accent); color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; }
    .success-msg { color: #2ed573; font-size: 0.85rem; margin-bottom: 0.75rem; background: rgba(46,213,115,0.1); padding: 0.5rem; border-radius: 6px; }
    .error-msg { color: #e74c3c; font-size: 0.85rem; margin-bottom: 0.75rem; }
    .admin-actions { display: flex; gap: 1rem; }
    .btn-edit { padding: 0.6rem 1.25rem; background: var(--accent); color: white; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 0.9rem; }
    .btn-delete { padding: 0.6rem 1.25rem; background: transparent; border: 1.5px solid #e74c3c; color: #e74c3c; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 0.9rem; }
  `]
})
export class BookDetailComponent implements OnInit {
  book: BookResponse | null = null;
  borrowForm: FormGroup;
  loading = false;
  successMsg = '';
  errorMsg = '';
  isLoggedIn = false;
  isAdmin = false;
  minDate = new Date().toISOString().split('T')[0];

  constructor(
    private route: ActivatedRoute, private router: Router,
    private bookService: BookService, private borrowService: BorrowService,
    private authService: AuthService, private fb: FormBuilder
  ) {
    this.borrowForm = this.fb.group({ dateRetourPrevue: ['', Validators.required] });
  }

  ngOnInit() {
    this.isLoggedIn = this.authService.isLoggedIn();
    this.isAdmin = this.authService.isAdmin();
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.bookService.getById(id).subscribe(book => this.book = book);
  }

  emprunter() {
    if (this.borrowForm.invalid || !this.book) return;
    this.loading = true;
    this.borrowService.emprunter({ bookId: this.book.id, dateRetourPrevue: this.borrowForm.value.dateRetourPrevue }).subscribe({
      next: () => { this.loading = false; this.successMsg = 'Emprunt effectué avec succès !'; this.book!.quantite--; if(this.book!.quantite===0) this.book!.disponible=false; },
      error: (err) => { this.loading = false; this.errorMsg = err.error?.message || 'Erreur lors de l\'emprunt'; },
    });
  }

  deleteBook() {
    if (!this.book || !confirm('Supprimer ce livre ?')) return;
    this.bookService.delete(this.book.id).subscribe(() => this.router.navigate(['/books']));
  }
}
