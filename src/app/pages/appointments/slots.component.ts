import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AvailabilityService } from '../../services/availability.service';
import { AppointmentsService } from '../../services/appointments.service';
import { SlotDTO } from '../../models';

function toUtcIso(local: string) { return new Date(local).toISOString(); }

@Component({
  selector: 'app-slots',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <h2 class="mb">Demo de agenda (OPEN) y reserva</h2>

  <section class="card">
    <h3>Abrir ventana (OPEN)</h3>
    <label>Profesional: <input type="number" [(ngModel)]="proId"></label>
    <label>Inicio: <input type="datetime-local" [(ngModel)]="openStart"></label>
    <label>Fin: <input type="datetime-local" [(ngModel)]="openEnd"></label>
    <button (click)="openWindow()">Abrir</button>
  </section>

  <section class="card">
    <h3>Consultar slots</h3>
    <label>Desde: <input type="datetime-local" [(ngModel)]="qFrom"></label>
    <label>Hasta: <input type="datetime-local" [(ngModel)]="qTo"></label>
    <label>Minutos: <input type="number" [(ngModel)]="slotMinutes"></label>
    <button (click)="loadSlots()">Ver</button>
  </section>

  <section class="card" *ngIf="slots.length">
    <h3>Slots</h3>
    <ul>
      <li *ngFor="let s of slots">
        {{ s.startTs | date:'short' }} → {{ s.endTs | date:'short' }}
        <button (click)="book(s)">Reservar</button>
      </li>
    </ul>
  </section>
  `,
  styles: [`
    .card { padding: 12px; margin: 12px 0; border: 1px solid #ddd; border-radius: 8px; }
    label { margin-right: 12px; display: inline-block; }
    .mb { margin-bottom: 8px; }
  `]
})
export class SlotsComponent {
  #avail = inject(AvailabilityService);
  #appts = inject(AppointmentsService);

  proId = 1;
  patientId = 1001;

  openStart = ''; openEnd = '';
  qFrom = ''; qTo = '';
  slotMinutes = 30;

  slots: SlotDTO[] = [];

  openWindow() {
    if (!this.openStart || !this.openEnd) return alert('completá inicio y fin');
    this.#avail.addOpenBlock(this.proId, toUtcIso(this.openStart), toUtcIso(this.openEnd))
      .subscribe({ next: _ => alert('ventana creada ✅'), error: e => alert('error al crear ventana') });
  }

  loadSlots() {
    if (!this.qFrom || !this.qTo) return alert('completá rango');
    this.#avail.slots(this.proId, toUtcIso(this.qFrom), toUtcIso(this.qTo), this.slotMinutes)
      .subscribe(ss => this.slots = ss);
  }

  book(s: SlotDTO) {
    this.#appts.book({ professionalId: this.proId, patientId: this.patientId, startTs: s.startTs, endTs: s.endTs })
      .subscribe({
        next: _ => alert('reservado ✅'),
        error: err => alert(err?.error?.message ?? 'conflicto (409) u otro error')
      });
  }
}
