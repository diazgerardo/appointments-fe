import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Patient } from '../models';

@Injectable({ providedIn: 'root' })
export class PatientsService {
  private base = '/api/patients';
  constructor(private http: HttpClient) {}
  list(): Observable<Patient[]> { return this.http.get<Patient[]>(this.base); }
  create(p: Patient): Observable<Patient> { return this.http.post<Patient>(this.base, p); }
}

