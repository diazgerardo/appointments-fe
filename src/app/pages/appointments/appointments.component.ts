import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AppointmentsService } from '../../services/appointments.service';
import { ProfessionalsService } from '../../services/professionals.service';
import { PatientsService } from '../../services/patients.service';
import { Appointment, Patient, Professional } from '../../models';

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './appointments.component.html'
})
export class AppointmentsComponent {
  pros: Professional[] = [];
  pats: Patient[] = [];
  items: Appointment[] = [];

  proId = '';
  patId = '';
  startLocal = ''; // yyyy-MM-ddTHH:mm
  endLocal = '';
  notes = '';
  dateView = '';

  constructor(
    private apis: AppointmentsService,
    private proApi: ProfessionalsService,
    private patApi: PatientsService
  ) {
    this.proApi.list().subscribe(d => this.pros = d);
    this.patApi.list().subscribe(d => this.pats = d);
  }

  private toUtcIso(local: string): string { return new Date(local).toISOString(); }

  create() {
    if (!this.proId || !this.patId || !this.startLocal || !this.endLocal) return;
    const a: Appointment = {
      professionalId: this.proId,
      patientId: this.patId,
      startUtc: this.toUtcIso(this.startLocal),
      endUtc: this.toUtcIso(this.endLocal),
      notes: this.notes
    };
    this.apis.create(a).subscribe(() => { this.notes = ''; this.refreshDay(); });
  }

  refreshDay() {
    if (!this.proId || !this.dateView) return;
    const from = new Date(this.dateView + 'T00:00').toISOString();
    const to   = new Date(this.dateView + 'T23:59').toISOString();
    this.apis.byProfessional(this.proId, from, to).subscribe(d => this.items = d);
  }
  
  nameForPatient(id: string): string {
    const p = this.pats?.find(x => x.id === id);
    return p?.fullName ?? id;
  }

}

