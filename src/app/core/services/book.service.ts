import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BookRequest, BookResponse } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class BookService {
  private apiUrl = 'http://localhost:8080/api/books';
  constructor(private http: HttpClient) {}
  getAll(): Observable<BookResponse[]> { return this.http.get<BookResponse[]>(this.apiUrl); }
  getById(id: number): Observable<BookResponse> { return this.http.get<BookResponse>(`${this.apiUrl}/${id}`); }
  getAvailable(): Observable<BookResponse[]> { return this.http.get<BookResponse[]>(`${this.apiUrl}/disponibles`); }
  search(keyword: string): Observable<BookResponse[]> {
    return this.http.get<BookResponse[]>(`${this.apiUrl}/search`, { params: new HttpParams().set('keyword', keyword) });
  }
  create(book: BookRequest): Observable<BookResponse> { return this.http.post<BookResponse>(this.apiUrl, book); }
  update(id: number, book: BookRequest): Observable<BookResponse> { return this.http.put<BookResponse>(`${this.apiUrl}/${id}`, book); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.apiUrl}/${id}`); }
}
