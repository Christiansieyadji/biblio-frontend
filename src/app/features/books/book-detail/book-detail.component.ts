import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { BookService } from '../../../core/services/book.service';
import { BorrowService } from '../../../core/services/borrow.service';
import { AuthService } from '../../../core/services/auth.service';
import { Book } from '../../../core/models/book.model';

@Component({
  selector: 'app-book-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  template: `
    <div class="page" *ngIf="book">
      <div class="back-link">
        <a routerLink="/books">← Retour au catalogue</a>
      </div>

      <div class="detail-layout">
        <div class="book-visual" [style.background]="getColor(book.categorie)">
          <span class="big-emoji">📚</span>
          <div class="book-meta-overlay">
            <span class="isbn" *ngIf="book.isbn">
              ISBN: {{ book.isbn }}
            </span>
          </div>
        </div>

        <div class="book-details">
          <span class="category">
            {{ book.categorie || 'Non classé' }}
          </span>

          <h1>{{ book.titre }}</h1>

          <p class="author">
            par <strong>{{ book.auteur }}</strong>
          </p>

          <div class="status-bar">
            <span
              class="badge"
              [class.available]="book.disponible"
              [class.unavailable]="!book.disponible"
            >
              {{ book.disponible ? '✓ Disponible' : '✗ Indisponible' }}
            </span>

            <span class="qty-info">
              {{ book.quantite }} exemplaire(s) en stock
            </span>
          </div>

          <p class="description" *ngIf="book.description">
            {{ book.description }}
          </p>

          <p class="description" *ngIf="!book.description">
            Aucune description disponible.
          </p>

          <!-- Section Emprunt -->
          <div class="borrow-section" *ngIf="!auth.isAdmin && book.disponible">
            <h3>Emprunter ce livre</h3>

            <form [formGroup]="borrowForm" (ngSubmit)="onBorrow()">
              <div class="field">
                <label>Date de retour prévue</label>
                <input
                  type="date"
                  formControlName="dateRetourPrevue"
                  [min]="tomorrow"
                />
              </div>

              <div class="success-msg" *ngIf="successMsg">
                {{ successMsg }}
              </div>

              <div class="error-msg" *ngIf="errorMsg">
                {{ errorMsg }}
              </div>

              <button
                type="submit"
                class="btn-borrow"
                [disabled]="borrowLoading"
              >
                {{ borrowLoading ? 'En cours...' : '📖 Emprunter' }}
              </button>
            </form>
          </div>

          <!-- Actions Admin -->
          <div class="admin-actions" *ngIf="auth.isAdmin">
            <a
              [routerLink]="['/books', book.id, 'edit']"
              class="btn-edit"
            >
              ✏️ Modifier
            </a>

            <button (click)="onDelete()" class="btn-delete">
              🗑️ Supprimer
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="loading" *ngIf="loading">
      <div class="spinner"></div>
    </div>
  `,
  styles: [`
    .page { padding: 2rem; max-width: 1100px; margin: 0 auto; }
    .back-link a { color: var(--accent); text-decoration: none; font-size: 0.9rem; font-weight: 500; }
    .back-link a:hover { text-decoration: underline; }
    .detail-layout { display: grid; grid-template-columns: 300px 1fr; gap: 3rem; margin-top: 2rem; }
    .book-visual { border-radius: 16px; height: 400px; display: flex; align-items: center; justify-content: center; flex-direction: column; position: relative; }
    .big-emoji { font-size: 6rem; }
    .book-meta-overlay { position: absolute; bottom: 1rem; left: 1rem; right: 1rem; }
    .isbn { background: rgba(0,0,0,0.3); color: white; font-size: 0.75rem; padding: 4px 10px; border-radius: 20px; }
    .category { font-size: 0.8rem; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; color: var(--accent); }
    h1 { font-family: 'Playfair Display', serif; font-size: 2.2rem; margin: 0.5rem 0; }
    .author { color: var(--text-secondary); margin-bottom: 1.5rem; }
    .status-bar { display: flex; align-items: center; gap: 1rem; margin-bottom: 1.5rem; }
    .badge { padding: 5px 14px; border-radius: 20px; font-size: 0.85rem; font-weight: 600; }
    .badge.available { background: #dcfce7; color: #16a34a; }
    .badge.unavailable { background: #fee2e2; color: #dc2626; }
    .qty-info { color: var(--text-secondary); font-size: 0.85rem; }
    .description { color: var(--text-secondary); line-height: 1.7; margin-bottom: 2rem; }
    .borrow-section { background: var(--bg-secondary); border-radius: 12px; padding: 1.5rem; margin-bottom: 1rem; }
    .field { margin-bottom: 1rem; }
    .field label { display: block; font-size: 0.82rem; font-weight: 600; margin-bottom: 0.4rem; }
    .field input { padding: 0.6rem 1rem; border: 1.5px solid var(--border); border-radius: 8px; width: 200px; }
    .btn-borrow { padding: 0.7rem 1.8rem; background: var(--accent); color: white; border: none; border-radius: 8px; cursor: pointer; }
    .btn-borrow:disabled { opacity: 0.6; cursor: not-allowed; }
    .success-msg { background: #dcfce7; color: #16a34a; padding: 0.6rem 1rem; border-radius: 8px; margin-bottom: 1rem; }
    .error-msg { background: #fee2e2; color: #dc2626; padding: 0.6rem 1rem; border-radius: 8px; margin-bottom: 1rem; }
    .admin-actions { display: flex; gap: 1rem; }
    .btn-edit { padding: 0.7rem 1.5rem; background: #fef3c7; color: #d97706; border-radius: 8px; text-decoration: none; }
    .btn-delete { padding: 0.7rem 1.5rem; background: #fee2e2; color: #dc2626; border-radius: 8px; border: none; cursor: pointer; }
    .loading { display: flex; justify-content: center; padding: 4rem; }
    .spinner { width: 40px; height: 40px; border: 3px solid var(--border); border-top-color: var(--accent); border-radius: 50%; animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class BookDetailComponent implements OnInit {

  book?: Book;
  loading = true;

  borrowForm: FormGroup;
  borrowLoading = false;
  successMsg = '';
  errorMsg = '';

  tomorrow = new Date(Date.now() + 86400000)
    .toISOString()
    .split('T')[0];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private bookService: BookService,
    private borrowService: BorrowService,
    public auth: AuthService,
    private fb: FormBuilder
  ) {
    this.borrowForm = this.fb.group({
      dateRetourPrevue: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    this.bookService.getById(id).subscribe({
      next: (b) => {
        this.book = b;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      },
    });
  }

  onBorrow(): void {
    if (!this.book || this.borrowForm.invalid) return;

    this.borrowLoading = true;
    this.successMsg = '';
    this.errorMsg = '';

    this.borrowService.emprunter({
      bookId: this.book.id,
      dateRetourPrevue: this.borrowForm.value.dateRetourPrevue
    }).subscribe({
      next: () => {
        this.successMsg = 'Livre emprunté avec succès !';
        this.borrowLoading = false;

        this.book!.quantite--;

        if (this.book!.quantite === 0) {
          this.book!.disponible = false;
        }
      },
      error: (err) => {
        this.errorMsg =
          err?.error?.message || "Erreur lors de l\'emprunt";
        this.borrowLoading = false;
      }
    });
  }

  onDelete(): void {
    if (!this.book) return;

    if (confirm('Supprimer ce livre ?')) {
      this.bookService.delete(this.book.id).subscribe({
        next: () => this.router.navigate(['/books'])
      });
    }
  }

  getColor(cat: string): string {
    const colors: Record<string, string> = {
      Roman: 'linear-gradient(135deg,#667eea,#764ba2)',
      Science: 'linear-gradient(135deg,#11998e,#38ef7d)',
      Histoire: 'linear-gradient(135deg,#f7971e,#ffd200)',
      Informatique: 'linear-gradient(135deg,#4facfe,#00f2fe)'
    };

    return colors[cat] ||
      'linear-gradient(135deg,#2c6e8a,#1a4a6b)';
  }
}