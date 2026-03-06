import { Routes } from '@angular/router';
import { adminGuard } from '../../core/guards/auth.guard';

export const BORROWS_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./my-borrows.component').then(m => m.MyBorrowsComponent) },
  { path: 'all', canActivate: [adminGuard], loadComponent: () => import('./all-borrows.component').then(m => m.AllBorrowsComponent) }
];
