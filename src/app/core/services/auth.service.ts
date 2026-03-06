import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { AuthResponse, LoginRequest, RegisterRequest } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = 'http://localhost:8080/api/auth';
  private currentUserSubject = new BehaviorSubject<AuthResponse | null>(this.getStoredUser());
  currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {}

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, request).pipe(tap(res => this.storeUser(res)));
  }
  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, request).pipe(tap(res => this.storeUser(res)));
  }
  logout(): void {
    localStorage.removeItem('biblio_user');
    this.currentUserSubject.next(null);
    this.router.navigate(['/auth/login']);
  }
  getToken(): string | null { return this.getStoredUser()?.token ?? null; }
  isLoggedIn(): boolean { return !!this.getStoredUser(); }
  isAdmin(): boolean { return this.getStoredUser()?.role === 'ADMIN'; }
  getCurrentUser(): AuthResponse | null { return this.currentUserSubject.value; }
  private storeUser(user: AuthResponse): void {
    localStorage.setItem('biblio_user', JSON.stringify(user));
    this.currentUserSubject.next(user);
  }
  private getStoredUser(): AuthResponse | null {
    const stored = localStorage.getItem('biblio_user');
    return stored ? JSON.parse(stored) : null;
  }
}
