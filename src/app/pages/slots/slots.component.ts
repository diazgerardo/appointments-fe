import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpParams } from '@angular/common/http';

type LocationType = 'HOSPITAL' | 'PRIVATE';
type SlotStatus = 'AVAILABLE' | 'BOOKED';

interface BookingItemDTO {
  appointmentId: string;
  patientId: string;
  patientName: string | null;
}

interface SlotViewDTO {
  professionalId: string;
  professionalName: string | null;
  startTs: string; // ISO-8601 UTC
  endTs: string;   // ISO-8601 UTC
  locationType: LocationType;
  status: SlotStatus;
  overlapCount: number;          // 0..3
  bookings: BookingItemDTO[];    // hasta 3
}

function toUtcIso(local: string): string {
  // 'YYYY-MM-DDTHH:mm' (local) -> ISO UTC
  return new Date(local).toISOString();
}

@Component({
  selector: 'app-slots',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <h2>Slots</h2>

  <fieldset class="card">
    <label>Vista:
      <select [(ngModel)]="viewMode">
        <option value="professional">Por profesional</option>
        <option value="patient">Por paciente</option>
      </select>
    </label>

    <ng-container *ngIf="viewMode==='professional'; else patientInputs">
      <label>professionalId:
        <input [(ngModel)]="professionalId" placeholder="ObjectId de Mongo">
      </label>
      <label>include:
        <select [(ngModel)]="include">
          <option value="">all</option>
          <option value="available">available</option>
          <option value="booked">booked</option>
        </select>
      </label>
    </ng-container>
    <ng-template #patientInputs>
      <label>patientId:
        <input [(ngModel)]="patientId" placeholder="ObjectId de Mongo">
      </label>
    </ng-template>

    <label>Desde:
      <input type="datetime-local" [(ngModel)]="fromLocal">
    </label>
    <label>Hasta:
      <input type="datetime-local" [(ngModel)]="toLocal">
    </label>
    <label>slotMinutes:
      <input type="number" [(ngModel)]="slotMinutes">
    </label>

    <button (click)="load()">Buscar</button>
  </fieldset>

  <section *ngIf="rows?.length" class="card">
    <h3>Resultados ({{rows.length}})</h3>

    <table class="grid">
      <thead>
        <tr>
          <th>Profesional</th>
          <th>Inicio</th>
          <th>Fin</th>
          <th>Loc</th>
          <th>Estado</th>
          <th>#</th>
          <th>Bookings</th>
        </tr>
      </thead>
      <tbody>
        <tr *ngFor="let r of rows">
          <td>{{ r.professionalName || r.professionalId }}</td>
          <td>{{ r.startTs | date:'short' }}</td>
          <td>{{ r.endTs   | date:'short' }}</td>
          <td>{{ r.locationType }}</td>
          <td>{{ r.status }}</td>
          <td>{{ r.overlapCount }}</td>
          <td>
            <div *ngIf="!r.bookings?.length">—</div>
            <ul *ngIf="r.bookings?.length">
              <li *ngFor="let b of r.bookings">
                {{ b.appointmentId }} — {{ b.patientName || b.patientId }}
              </li>
            </ul>
          </td>
        </tr>
      </tbody>
    </table>
  </section>

  <p *ngIf="rows && !rows.length" class="muted">Sin resultados para el rango/criterios.</p>
  `,
  styles: [`
    .card { padding: 12px; margin: 12px 0; border: 1px solid #e5e5e5; border-radius: 8px; }
    label { margin-right: 12px; display: inline-block; }
    table.grid { width: 100%; border-collapse: collapse; }
    .grid th, .grid td { border-bottom: 1px solid #eee; padding: 6px 8px; text-align: left; }
    .muted { color: #888; margin: 12px 0; }
  `]
})
export class SlotsComponent {
  #http = inject(HttpClient);

  // UI state
  viewMode: 'professional' | 'patient' = 'professional';
  professionalId = '';
  patientId = '';
  fromLocal = '';
  toLocal = '';
  slotMinutes = 30;
  include = ''; // "", "available", "booked"

  rows: SlotViewDTO[] = [];

  load() {
    if (!this.fromLocal || !this.toLocal) { alert('Completá "Desde" y "Hasta"'); return; }

    const paramsBase = new HttpParams()
      .set('from', toUtcIso(this.fromLocal))
      .set('to', toUtcIso(this.toLocal))
      .set('slotMinutes', String(this.slotMinutes || 30));

    if (this.viewMode === 'professional') {
      if (!this.professionalId) { alert('Completá professionalId'); return; }
      let params = paramsBase;
      if (this.include === 'available' || this.include === 'booked') {
        params = params.set('include', this.include);
      }
      this.#http.get<SlotViewDTO[]>(`/api/slots/professionals/${this.professionalId}`, { params })
        .subscribe(rows => this.rows = rows);
    } else {
      if (!this.patientId) { alert('Completá patientId'); return; }
      this.#http.get<SlotViewDTO[]>(`/api/slots/patients/${this.patientId}`, { params: paramsBase })
        .subscribe(rows => this.rows = rows);
    }
  }
}
