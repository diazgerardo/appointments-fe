import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Appointment } from '../models';
import { BookRequest, CancelRequest } from '../models';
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
  getAvailability(proId: string, dateISO: string, slotMinutes = 30) {
    // dateISO must be YYYY-MM-DD (local date string)
    const params = new HttpParams().set('date', dateISO).set('slotMinutes', slotMinutes);
    return this.http.get<{
      startUtc: string;
      endUtc: string;
      capacityRemaining: number;
      locationType: 'PRIVATE'|'HOSPITAL';
      locationName?: string;
    }[]>(`/api/availability/${proId}`, { params });
  }

// @Injectable({ providedIn: 'root' }) class AppointmentsService { ... }

  book(req: BookRequest) {
    return this.http.post<any>('/api/appointments', req);
  }

  cancel(appointmentId: string, reason = 'by professional') {
    const body: CancelRequest = { reason };
    return this.http.post<void>(`/api/appointments/${appointmentId}/cancel`, body);
  }

}

