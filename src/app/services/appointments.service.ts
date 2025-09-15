import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Appointment } from '../models';

@Injectable({ providedIn: 'root' })
export class AppointmentsService {
  private base = '/api/appointments';
  constructor(private http: HttpClient) {}

  create(a: Appointment): Observable<Appointment> { return this.http.post<Appointment>(this.base, a); }
  updateStatus(id: string, status: string) {
    return this.http.patch<Appointment>(`${this.base}/${id}/status`, { status });
  }
  byProfessional(proId: string, fromIso: string, toIso: string) {
    const params = new HttpParams().set('from', fromIso).set('to', toIso);
    return this.http.get<Appointment[]>(`${this.base}/by-professional/${proId}`, { params });
  }
  byPatient(patientId: string) {
    return this.http.get<Appointment[]>(`${this.base}/by-patient/${patientId}`);
  }
}

