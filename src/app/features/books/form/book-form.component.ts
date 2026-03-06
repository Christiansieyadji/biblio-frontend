import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { BookService } from '../../../core/services/book.service';

@Component({
  selector: 'app-book-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="page-container">
      <a routerLink="/books" class="back-link">← Retour au catalogue</a>
      <div class="form-card">
        <h1>{{ isEdit ? 'Modifier le livre' : 'Ajouter un livre' }}</h1>
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="form-row">
            <div class="form-group">
              <label>Titre *</label>
              <input type="text" formControlName="titre" placeholder="Titre du livre" [class.error]="isInvalid('titre')">
              <span class="err" *ngIf="isInvalid('titre')">Titre requis</span>
            </div>
            <div class="form-group">
              <label>Auteur *</label>
              <input type="text" formControlName="auteur" placeholder="Nom de l'auteur" [class.error]="isInvalid('auteur')">
              <span class="err" *ngIf="isInvalid('auteur')">Auteur requis</span>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Catégorie</label>
              <input type="text" formControlName="categorie" placeholder="Roman, Science, Histoire...">
            </div>
            <div class="form-group">
              <label>ISBN</label>
              <input type="text" formControlName="isbn" placeholder="978-XXXXXXXXXX">
            </div>
          </div>
          <div class="form-group">
            <label>Description</label>
            <textarea formControlName="description" rows="3" placeholder="Description du livre..."></textarea>
          </div>
          <div class="form-group">
            <label>Quantité *</label>
            <input type="number" formControlName="quantite" min="0" [class.error]="isInvalid('quantite')">
            <span class="err" *ngIf="isInvalid('quantite')">Quantité invalide</span>
          </div>
          <div class="error-banner" *ngIf="errorMsg">{{ errorMsg }}</div>
          <div class="form-actions">
            <a routerLink="/books" class="btn-cancel">Annuler</a>
            <button type="submit" class="btn-submit" [disabled]="loading">
              {{ loading ? 'Enregistrement...' : (isEdit ? 'Modifier' : 'Ajouter') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .page-container { max-width: 700px; margin: 0 auto; padding: 2rem; }
    .back-link { color: var(--text-muted); text-decoration: none; font-size: 0.9rem; display: inline-block; margin-bottom: 1.5rem; }
    .form-card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 2.5rem; }
    h1 { font-family: 'Playfair Display', serif; font-size: 1.6rem; color: var(--text); margin: 0 0 2rem; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; }
    .form-group { margin-bottom: 1.25rem; }
    label { display: block; font-size: 0.82rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; text-transform: uppercase; letter-spacing: 0.5px; }
    input, textarea { width: 100%; padding: 0.7rem 1rem; background: var(--bg); border: 1.5px solid var(--border); border-radius: 8px; color: var(--text); font-size: 0.95rem; outline: none; transition: border-color 0.2s; box-sizing: border-box; font-family: inherit; }
    input:focus, textarea:focus { border-color: var(--accent); }
    input.error { border-color: #e74c3c; }
    .err { color: #e74c3c; font-size: 0.78rem; }
    .error-banner { background: rgba(231,76,60,0.1); border: 1px solid rgba(231,76,60,0.3); color: #e74c3c; padding: 0.7rem 1rem; border-radius: 8px; font-size: 0.85rem; margin-bottom: 1rem; }
    .form-actions { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 0.5rem; }
    .btn-cancel { padding: 0.7rem 1.5rem; border: 1.5px solid var(--border); border-radius: 8px; text-decoration: none; color: var(--text-muted); font-weight: 600; }
    .btn-submit { padding: 0.7rem 1.5rem; background: var(--accent); color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; }
    .btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }
  `]
})
export class BookFormComponent implements OnInit {
  form: FormGroup;
  isEdit = false;
  bookId: number | null = null;
  loading = false;
  errorMsg = '';

  constructor(private fb: FormBuilder, private bookService: BookService, private route: ActivatedRoute, private router: Router) {
    this.form = this.fb.group({
      titre: ['', Validators.required],
      auteur: ['', Validators.required],
      categorie: [''],
      isbn: [''],
      description: [''],
      quantite: [1, [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit() {
    this.bookId = Number(this.route.snapshot.paramMap.get('id')) || null;
    if (this.bookId) {
      this.isEdit = true;
      this.bookService.getById(this.bookId).subscribe(book => this.form.patchValue(book));
    }
  }

  isInvalid(f: string) { const c = this.form.get(f); return !!(c?.invalid && c?.touched); }

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    const obs = this.isEdit ? this.bookService.update(this.bookId!, this.form.value) : this.bookService.create(this.form.value);
    obs.subscribe({
      next: (book) => { this.loading = false; this.router.navigate(['/books', book.id]); },
      error: (err) => { this.loading = false; this.errorMsg = err.error?.message || 'Erreur'; }
    });
  }
}
