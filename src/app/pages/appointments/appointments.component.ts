import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AppointmentsService } from '../../services/appointments.service';
import { ProfessionalsService } from '../../services/professionals.service';
import { PatientsService } from '../../services/patients.service';
import { Appointment, Patient, Professional } from '../../models';

// keep in-sync with backend dto fields
type LocationType = 'PRIVATE' | 'HOSPITAL';
interface SlotAvailabilityDto {
  startUtc: string;
  endUtc: string;
  capacityRemaining: number;
  locationType: LocationType;
  locationName?: string;
}

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './appointments.component.html'
})
export class AppointmentsComponent {
  // data sources
  pros: Professional[] = [];
  pats: Patient[] = [];

  // UI state
  proId = '';
  patId = '';
  day = '';                 // yyyy-MM-dd (from <input type="date">)
  slotMinutes = 30;
  notes = '';

  // availability + selection
  avail: SlotAvailabilityDto[] = [];
  selected = new Set<string>(); // key = startUtc ISO string

  // optional feedback
  loading = false;
  error: string | null = null;

  constructor(
    private apis: AppointmentsService,
    private proApi: ProfessionalsService,
    private patApi: PatientsService
  ) {
    // preload professionals and patients
    this.proApi.list().subscribe({
      next: d => this.pros = d,
      error: () => this.error = 'Failed to load professionals'
    });
    this.patApi.list().subscribe({
      next: d => this.pats = d,
      error: () => this.error = 'Failed to load patients'
    });
  }

  /** Refresh the availability grid for current (proId, day, slotMinutes) */
  loadAvailability(): void {
    this.error = null;
    this.selected.clear();
    this.avail = [];

    if (!this.proId || !this.day || this.slotMinutes <= 0) return;

    this.loading = true;
    this.apis.getAvailability(this.proId, this.day, this.slotMinutes)
      .subscribe({
        next: d => { this.avail = d ?? []; this.loading = false; },
        error: () => { this.error = 'Failed to load availability'; this.loading = false; }
      });
  }

  /** Checkbox click toggles a slot selection */
  toggleSlot(s: SlotAvailabilityDto): void {
    const key = s.startUtc;
    if (this.selected.has(key)) this.selected.delete(key);
    else this.selected.add(key);
  }

  isSelected(s: SlotAvailabilityDto): boolean {
    return this.selected.has(s.startUtc);
  }

  /** Book all selected slots; sequentially to keep logs simple (can parallelize later) */
  bookSelected(): void {
    this.error = null;
    if (!this.proId || !this.patId || this.selected.size === 0) return;

    // gather the selected slots in chronological order for a predictable flow
    const chosen = this.avail
      .filter(s => this.selected.has(s.startUtc))
      .sort((a, b) => a.startUtc.localeCompare(b.startUtc));

    const step = () => {
      const s = chosen.shift();
      if (!s) {
        // done → refresh availability so the grid reflects new capacity
        this.selected.clear();
        this.loadAvailability();
        return;
      }
      const payload: Appointment = {
        professionalId: this.proId,
        patientId: this.patId,
        startUtc: s.startUtc,
        endUtc: s.endUtc,
        notes: this.notes || ''
      };
      this.apis.create(payload).subscribe({
        next: () => step(),
        error: () => {
          // keep going even if one fails; you can collect/report errors if you want
          step();
        }
      });
    };

    step();
  }
}

