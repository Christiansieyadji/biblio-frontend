import { Routes } from '@angular/router';
import { authGuard, adminGuard } from '../../core/guards/auth.guard';

export const BOOKS_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./list/book-list.component').then(m => m.BookListComponent) },
  { path: 'new', canActivate: [authGuard, adminGuard], loadComponent: () => import('./form/book-form.component').then(m => m.BookFormComponent) },
  { path: ':id/edit', canActivate: [authGuard, adminGuard], loadComponent: () => import('./form/book-form.component').then(m => m.BookFormComponent) },
  { path: ':id', loadComponent: () => import('./detail/book-detail.component').then(m => m.BookDetailComponent) }
];
