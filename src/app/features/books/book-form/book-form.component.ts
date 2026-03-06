import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { BookService } from '../../../core/services/book.service';

@Component({
  selector: 'app-book-form',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  template: `
    <div class="page">
      <div class="back-link"><a routerLink="/books">← Retour au catalogue</a></div>
      <div class="form-card">
        <h2>{{ isEdit ? 'Modifier le livre' : 'Ajouter un livre' }}</h2>
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="grid-2">
            <div class="field">
              <label>Titre *</label>
              <input formControlName="titre" placeholder="Titre du livre" [class.error]="isInvalid('titre')">
              <span class="err" *ngIf="isInvalid('titre')">Titre requis</span>
            </div>
            <div class="field">
              <label>Auteur *</label>
              <input formControlName="auteur" placeholder="Nom de l'auteur" [class.error]="isInvalid('auteur')">
              <span class="err" *ngIf="isInvalid('auteur')">Auteur requis</span>
            </div>
          </div>
          <div class="grid-2">
            <div class="field">
              <label>Catégorie</label>
              <input formControlName="categorie" placeholder="Roman, Science, Histoire...">
            </div>
            <div class="field">
              <label>ISBN</label>
              <input formControlName="isbn" placeholder="978-X-XXXX-XXXX-X">
            </div>
          </div>
          <div class="field">
            <label>Quantité *</label>
            <input type="number" formControlName="quantite" min="0" [class.error]="isInvalid('quantite')">
            <span class="err" *ngIf="isInvalid('quantite')">Quantité invalide</span>
          </div>
          <div class="field">
            <label>Description</label>
            <textarea formControlName="description" rows="4" placeholder="Description du livre..."></textarea>
          </div>
          <div class="error-msg" *ngIf="errorMsg">{{ errorMsg }}</div>
          <div class="form-actions">
            <a routerLink="/books" class="btn-cancel">Annuler</a>
            <button type="submit" [disabled]="loading" class="btn-submit">
              {{ loading ? 'Sauvegarde...' : (isEdit ? 'Modifier' : 'Ajouter') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 2rem; max-width: 700px; margin: 0 auto; }
    .back-link a { color: var(--accent); text-decoration: none; font-size: 0.9rem; font-weight: 500; }
    .form-card { background: var(--surface); border-radius: 16px; border: 1px solid var(--border); padding: 2.5rem; margin-top: 1.5rem; }
    .form-card h2 { font-family: 'Playfair Display', serif; font-size: 1.8rem; margin: 0 0 2rem; color: var(--text-primary); }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .field { margin-bottom: 1.2rem; }
    .field label { display: block; font-size: 0.82rem; font-weight: 600; color: var(--text-secondary); margin-bottom: 0.4rem; }
    .field input, .field textarea { width: 100%; padding: 0.7rem 1rem; border: 1.5px solid var(--border); border-radius: 8px; background: var(--bg-primary); color: var(--text-primary); font-size: 0.92rem; box-sizing: border-box; transition: border 0.2s; resize: vertical; font-family: inherit; }
    .field input:focus, .field textarea:focus { outline: none; border-color: var(--accent); }
    .field input.error { border-color: #ef4444; }
    .err { color: #ef4444; font-size: 0.75rem; margin-top: 4px; display: block; }
    .error-msg { background: #fee2e2; color: #dc2626; padding: 0.75rem; border-radius: 8px; font-size: 0.875rem; margin-bottom: 1rem; }
    .form-actions { display: flex; gap: 1rem; justify-content: flex-end; margin-top: 1.5rem; }
    .btn-cancel { padding: 0.7rem 1.5rem; border: 1.5px solid var(--border); border-radius: 8px; color: var(--text-secondary); text-decoration: none; font-size: 0.9rem; font-weight: 500; }
    .btn-submit { padding: 0.7rem 1.8rem; background: var(--accent); color: white; border: none; border-radius: 8px; font-size: 0.9rem; font-weight: 600; cursor: pointer; transition: opacity 0.2s; }
    .btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }
    @media (max-width: 600px) { .grid-2 { grid-template-columns: 1fr; } }
  `]
})
export class BookFormComponent implements OnInit {
  form: FormGroup;
  isEdit = false;
  bookId?: number;
  loading = false;
  errorMsg = '';

  constructor(private fb: FormBuilder, private route: ActivatedRoute, private router: Router, private bookService: BookService) {
    this.form = this.fb.group({
      titre: ['', Validators.required], auteur: ['', Validators.required],
      categorie: [''], isbn: [''], quantite: [1, [Validators.required, Validators.min(0)]], description: ['']
    });
  }

  ngOnInit(): void {
    this.bookId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.bookId) {
      this.isEdit = true;
      this.bookService.getById(this.bookId).subscribe(b => this.form.patchValue(b));
    }
  }

  isInvalid(f: string): boolean { const c = this.form.get(f); return !!(c?.invalid && c?.touched); }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    const obs = this.isEdit ? this.bookService.update(this.bookId!, this.form.value) : this.bookService.create(this.form.value);
    obs.subscribe({ next: () => this.router.navigate(['/books']), error: (err) => { this.errorMsg = err.error?.message || 'Erreur'; this.loading = false; } });
  }
}
