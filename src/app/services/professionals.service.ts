import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Professional } from '../models';

@Injectable({ providedIn: 'root' })
export class ProfessionalsService {
  private base = '/api/professionals';
  constructor(private http: HttpClient) {}
  list(): Observable<Professional[]> { return this.http.get<Professional[]>(this.base); }
  create(p: Professional): Observable<Professional> { return this.http.post<Professional>(this.base, p); }
  update(id: string, p: Professional): Observable<Professional> { return this.http.put<Professional>(`${this.base}/${id}`, p); }
  delete(id: string): Observable<void> { return this.http.delete<void>(`${this.base}/${id}`); }
}

