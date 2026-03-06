import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { BookService } from '../../../core/services/book.service';
import { AuthService } from '../../../core/services/auth.service';
import { BookResponse } from '../../../shared/models/models';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1>Catalogue des Livres</h1>
          <p class="subtitle">{{ books.length }} livres dans la bibliothèque</p>
        </div>
        <a *ngIf="isAdmin" routerLink="/books/new" class="btn-primary">+ Ajouter un livre</a>
      </div>
      <div class="search-bar">
        <input type="text" [(ngModel)]="searchKeyword" (ngModelChange)="onSearch($event)" placeholder="🔍 Rechercher par titre, auteur ou catégorie...">
        <label class="toggle-available">
          <input type="checkbox" [(ngModel)]="showOnlyAvailable" (change)="loadBooks()">
          Disponibles uniquement
        </label>
      </div>
      <div class="loading" *ngIf="loading">Chargement...</div>
      <div class="books-grid" *ngIf="!loading">
        <div class="book-card" *ngFor="let book of books" [routerLink]="['/books', book.id]">
          <div class="book-cover">
            <span class="book-emoji">📖</span>
            <span class="book-category" *ngIf="book.categorie">{{ book.categorie }}</span>
          </div>
          <div class="book-info">
            <h3 class="book-title">{{ book.titre }}</h3>
            <p class="book-author">{{ book.auteur }}</p>
            <div class="book-footer">
              <span class="availability" [class.available]="book.disponible" [class.unavailable]="!book.disponible">
                {{ book.disponible ? '✓ Disponible' : '✗ Indisponible' }}
              </span>
              <span class="quantity">{{ book.quantite }} ex.</span>
            </div>
          </div>
        </div>
        <div class="empty-state" *ngIf="books.length === 0"><span>📚</span><p>Aucun livre trouvé</p></div>
      </div>
    </div>
  `,
  styles: [`
    .page-container { max-width: 1200px; margin: 0 auto; padding: 2rem; }
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2rem; }
    h1 { font-family: 'Playfair Display', serif; font-size: 2rem; color: var(--text); margin: 0 0 0.25rem; }
    .subtitle { color: var(--text-muted); font-size: 0.9rem; margin: 0; }
    .btn-primary { padding: 0.6rem 1.25rem; background: var(--accent); color: white; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 0.9rem; }
    .search-bar { display: flex; align-items: center; gap: 1.5rem; margin-bottom: 2rem; }
    .search-bar input[type=text] { flex: 1; padding: 0.75rem 1.25rem; background: var(--surface); border: 1.5px solid var(--border); border-radius: 10px; color: var(--text); font-size: 0.95rem; outline: none; }
    .toggle-available { display: flex; align-items: center; gap: 0.5rem; color: var(--text-muted); font-size: 0.88rem; cursor: pointer; white-space: nowrap; }
    .loading { text-align: center; padding: 3rem; color: var(--text-muted); }
    .books-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 1.5rem; }
    .book-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; cursor: pointer; transition: transform 0.2s, box-shadow 0.2s, border-color 0.2s; }
    .book-card:hover { transform: translateY(-4px); box-shadow: 0 8px 24px rgba(0,0,0,0.15); border-color: var(--accent); }
    .book-cover { background: var(--accent-soft); padding: 2rem; text-align: center; position: relative; }
    .book-emoji { font-size: 3rem; }
    .book-category { position: absolute; top: 0.5rem; right: 0.5rem; font-size: 0.7rem; background: var(--accent); color: white; padding: 0.2rem 0.5rem; border-radius: 4px; font-weight: 600; }
    .book-info { padding: 1rem; }
    .book-title { font-weight: 700; color: var(--text); font-size: 0.95rem; margin: 0 0 0.25rem; line-height: 1.3; }
    .book-author { color: var(--text-muted); font-size: 0.82rem; margin: 0 0 0.75rem; }
    .book-footer { display: flex; justify-content: space-between; align-items: center; }
    .availability { font-size: 0.78rem; font-weight: 600; padding: 0.2rem 0.5rem; border-radius: 4px; }
    .available { background: rgba(46,213,115,0.15); color: #2ed573; }
    .unavailable { background: rgba(231,76,60,0.15); color: #e74c3c; }
    .quantity { color: var(--text-muted); font-size: 0.78rem; }
    .empty-state { grid-column: 1/-1; text-align: center; padding: 4rem; color: var(--text-muted); }
    .empty-state span { font-size: 3rem; display: block; margin-bottom: 1rem; }
  `]
})
export class BookListComponent implements OnInit {
  books: BookResponse[] = [];
  loading = false;
  searchKeyword = '';
  showOnlyAvailable = false;
  isAdmin = false;
  private searchTimer: any;

  constructor(private bookService: BookService, private authService: AuthService) {}

  ngOnInit() {
    this.isAdmin = this.authService.isAdmin();
    this.loadBooks();
  }

  loadBooks() {
    this.loading = true;
    const obs = this.showOnlyAvailable ? this.bookService.getAvailable() : this.bookService.getAll();
    obs.subscribe({ next: (books) => { this.books = books; this.loading = false; }, error: () => this.loading = false });
  }

  onSearch(keyword: string) {
    clearTimeout(this.searchTimer);
    if (!keyword.trim()) { this.loadBooks(); return; }
    this.searchTimer = setTimeout(() => {
      this.bookService.search(keyword).subscribe(books => this.books = books);
    }, 300);
  }
}
