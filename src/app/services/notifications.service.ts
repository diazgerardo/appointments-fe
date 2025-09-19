import { Injectable, NgZone } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class NotificationsService {
  constructor(private zone: NgZone) {}

  cancelledAppointments$(patientId: number) {
    return new Observable<any>(observer => {
      const es = new EventSource(`/api/notifications/stream?patientId=${patientId}`);
      es.addEventListener('AppointmentCancelled', (ev: MessageEvent) => {
        this.zone.run(() => observer.next(JSON.parse(ev.data)));
      });
      es.onerror = () => { this.zone.run(() => observer.error('sse error')); es.close(); };
      return () => es.close();
    });
  }
}
