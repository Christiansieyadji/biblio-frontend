import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserResponse, UserUpdateRequest } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class UserService {
  private apiUrl = 'http://localhost:8080/api/users';
  constructor(private http: HttpClient) {}
  getMe(): Observable<UserResponse> { return this.http.get<UserResponse>(`${this.apiUrl}/me`); }
  updateMe(request: UserUpdateRequest): Observable<UserResponse> { return this.http.put<UserResponse>(`${this.apiUrl}/me`, request); }
  getAll(): Observable<UserResponse[]> { return this.http.get<UserResponse[]>(this.apiUrl); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.apiUrl}/${id}`); }
}
