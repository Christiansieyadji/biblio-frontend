import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { BookService } from '../../../core/services/book.service';
import { AuthService } from '../../../core/services/auth.service';
import { Book } from '../../../core/models/book.model';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>Catalogue des livres</h1>
          <p class="subtitle">{{ filteredBooks.length }} livre(s) trouvé(s)</p>
        </div>
        <div class="header-actions">
          <div class="search-box">
            <input [(ngModel)]="searchQuery" (input)="onSearch()" placeholder="🔍 Rechercher titre, auteur, catégorie..." class="search-input">
          </div>
          <a *ngIf="auth.isAdmin" routerLink="/books/new" class="btn-primary">+ Ajouter un livre</a>
        </div>
      </div>

      <div class="filters">
        <button class="filter-btn" [class.active]="activeFilter === 'all'" (click)="setFilter('all')">Tous</button>
        <button class="filter-btn" [class.active]="activeFilter === 'available'" (click)="setFilter('available')">Disponibles</button>
        <button *ngFor="let cat of categories" class="filter-btn" [class.active]="activeFilter === cat" (click)="setFilter(cat)">{{ cat }}</button>
      </div>

      <div class="loading" *ngIf="loading">
        <div class="spinner"></div>
        <p>Chargement...</p>
      </div>

      <div class="books-grid" *ngIf="!loading">
        <div class="book-card" *ngFor="let book of filteredBooks" [routerLink]="['/books', book.id]">
          <div class="book-cover" [style.background]="getColor(book.categorie)">
            <span class="book-emoji">📚</span>
            <div class="book-spine"></div>
          </div>
          <div class="book-info">
            <span class="category-tag">{{ book.categorie || 'Non classé' }}</span>
            <h3>{{ book.titre }}</h3>
            <p class="author">{{ book.auteur }}</p>
            <div class="book-footer">
              <span class="availability" [class.available]="book.disponible" [class.unavailable]="!book.disponible">
                {{ book.disponible ? '✓ Disponible' : '✗ Indisponible' }}
              </span>
              <span class="qty">{{ book.quantite }} ex.</span>
            </div>
          </div>
        </div>

        <div class="empty-state" *ngIf="filteredBooks.length === 0">
          <span>📭</span>
          <p>Aucun livre trouvé</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 2rem; max-width: 1400px; margin: 0 auto; }
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2rem; flex-wrap: wrap; gap: 1rem; }
    .page-header h1 { font-family: 'Playfair Display', serif; font-size: 2rem; color: var(--text-primary); margin: 0; }
    .subtitle { color: var(--text-secondary); margin: 0.25rem 0 0; font-size: 0.9rem; }
    .header-actions { display: flex; gap: 1rem; align-items: center; flex-wrap: wrap; }
    .search-input { padding: 0.6rem 1.2rem; border: 1.5px solid var(--border); border-radius: 25px; background: var(--surface); color: var(--text-primary); font-size: 0.9rem; width: 300px; outline: none; transition: border 0.2s; }
    .search-input:focus { border-color: var(--accent); }
    .btn-primary { padding: 0.6rem 1.4rem; background: var(--accent); color: white; border: none; border-radius: 8px; font-size: 0.9rem; font-weight: 600; cursor: pointer; text-decoration: none; white-space: nowrap; transition: opacity 0.2s; }
    .btn-primary:hover { opacity: 0.9; }
    .filters { display: flex; gap: 0.5rem; margin-bottom: 1.5rem; flex-wrap: wrap; }
    .filter-btn { padding: 0.4rem 1rem; border-radius: 20px; border: 1.5px solid var(--border); background: transparent; color: var(--text-secondary); font-size: 0.85rem; cursor: pointer; transition: all 0.2s; }
    .filter-btn.active, .filter-btn:hover { background: var(--accent); color: white; border-color: var(--accent); }
    .loading { display: flex; flex-direction: column; align-items: center; gap: 1rem; padding: 4rem; }
    .spinner { width: 40px; height: 40px; border: 3px solid var(--border); border-top-color: var(--accent); border-radius: 50%; animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .books-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 1.5rem; }
    .book-card { background: var(--surface); border-radius: 12px; overflow: hidden; border: 1px solid var(--border); cursor: pointer; transition: transform 0.2s, box-shadow 0.2s; }
    .book-card:hover { transform: translateY(-4px); box-shadow: 0 12px 30px rgba(0,0,0,0.1); }
    .book-cover { height: 160px; display: flex; align-items: center; justify-content: center; position: relative; }
    .book-emoji { font-size: 3rem; }
    .book-info { padding: 1rem; }
    .category-tag { font-size: 0.7rem; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: var(--accent); }
    .book-info h3 { font-size: 0.95rem; font-weight: 700; color: var(--text-primary); margin: 0.3rem 0; line-height: 1.3; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .author { font-size: 0.82rem; color: var(--text-secondary); margin: 0 0 0.75rem; }
    .book-footer { display: flex; justify-content: space-between; align-items: center; }
    .availability { font-size: 0.75rem; font-weight: 600; padding: 3px 8px; border-radius: 12px; }
    .availability.available { background: #dcfce7; color: #16a34a; }
    .availability.unavailable { background: #fee2e2; color: #dc2626; }
    .qty { font-size: 0.75rem; color: var(--text-secondary); }
    .empty-state { grid-column: 1/-1; text-align: center; padding: 4rem; color: var(--text-secondary); }
    .empty-state span { font-size: 3rem; display: block; margin-bottom: 1rem; }
  `]
})
export class BookListComponent implements OnInit {
  books: Book[] = [];
  filteredBooks: Book[] = [];
  categories: string[] = [];
  searchQuery = '';
  activeFilter = 'all';
  loading = true;

  constructor(private bookService: BookService, public auth: AuthService) {}

  ngOnInit(): void {
    this.bookService.getAll().subscribe({
      next: (books) => {
        this.books = books;
        this.filteredBooks = books;
        this.categories = [...new Set(books.map(b => b.categorie).filter(c => !!c))];
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  onSearch(): void { this.applyFilters(); }

  setFilter(filter: string): void {
    this.activeFilter = filter;
    this.applyFilters();
  }

  applyFilters(): void {
    let result = this.books;
    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      result = result.filter(b => b.titre.toLowerCase().includes(q) || b.auteur.toLowerCase().includes(q) || b.categorie?.toLowerCase().includes(q));
    }
    if (this.activeFilter === 'available') result = result.filter(b => b.disponible);
    else if (this.activeFilter !== 'all') result = result.filter(b => b.categorie === this.activeFilter);
    this.filteredBooks = result;
  }

  getColor(categorie: string): string {
    const colors: Record<string, string> = {
      'Roman': 'linear-gradient(135deg, #667eea, #764ba2)',
      'Science': 'linear-gradient(135deg, #11998e, #38ef7d)',
      'Histoire': 'linear-gradient(135deg, #f7971e, #ffd200)',
      'Informatique': 'linear-gradient(135deg, #4facfe, #00f2fe)',
      'Philosophie': 'linear-gradient(135deg, #a18cd1, #fbc2eb)',
    };
    return colors[categorie] || 'linear-gradient(135deg, #2c6e8a, #1a4a6b)';
  }
}
