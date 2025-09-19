import { Routes } from '@angular/router';
import { ProfessionalsComponent } from './pages/professionals/professionals.component';
import { PatientsComponent } from './pages/patients/patients.component';
import { AppointmentsComponent } from './pages/appointments/appointments.component';

export const routes: Routes = [
  { path: '', redirectTo: 'appointments', pathMatch: 'full' },
  { path: 'appointments', component: AppointmentsComponent },
  { path: 'professionals', component: ProfessionalsComponent },
  { path: 'patients', component: PatientsComponent },
  { path: 'slots', loadComponent: () => import('./pages/slots/slots.component').then(m => m.SlotsComponent) },
];

