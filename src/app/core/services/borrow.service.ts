import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BorrowRequest, BorrowResponse } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class BorrowService {
  private apiUrl = 'http://localhost:8080/api/borrows';
  constructor(private http: HttpClient) {}
  emprunter(request: BorrowRequest): Observable<BorrowResponse> { return this.http.post<BorrowResponse>(this.apiUrl, request); }
  retourner(id: number): Observable<BorrowResponse> { return this.http.put<BorrowResponse>(`${this.apiUrl}/${id}/retourner`, {}); }
  prolonger(id: number): Observable<BorrowResponse> { return this.http.put<BorrowResponse>(`${this.apiUrl}/${id}/prolonger`, {}); }
  getMesEmprunts(): Observable<BorrowResponse[]> { return this.http.get<BorrowResponse[]>(`${this.apiUrl}/mes-emprunts`); }
  getAll(): Observable<BorrowResponse[]> { return this.http.get<BorrowResponse[]>(this.apiUrl); }
  getRetardataires(): Observable<BorrowResponse[]> { return this.http.get<BorrowResponse[]>(`${this.apiUrl}/retardataires`); }
}
