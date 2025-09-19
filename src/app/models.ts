export type DayOfWeek = 'MONDAY'|'TUESDAY'|'WEDNESDAY'|'THURSDAY'|'FRIDAY'|'SATURDAY'|'SUNDAY';
export type LocationType = 'PRIVATE'|'HOSPITAL';
export type Status = 'SCHEDULED'|'CONFIRMED'|'CANCELLED'|'COMPLETED';

export interface AvailabilitySlot {
  dayOfWeek: DayOfWeek;
  startLocalTime: string; // "14:00"
  endLocalTime: string;   // "18:00"
  locationType: LocationType;
  locationName?: string;
}

export interface Professional {
  id?: string;
  fullName: string;
  email?: string;
  phone?: string;
  specialty?: string;
  availability?: AvailabilitySlot[];
}

export interface Patient {
  id?: string;
  fullName: string;
  email?: string;
  phone?: string;
  diagnostic?: string;
  prescription?: string;
  requests?: string[];
}

export interface Appointment {
  id?: string;
  professionalId: string;
  patientId: string;
  startUtc: string;
  endUtc: string;
  status?: Status;
  notes?: string;
  locationType?: LocationType;
  locationName?: string;
}
// --- Disponibilidad / Turnos (Fase 2)
export interface BlockDTO {
  id?: string;
  professionalId: number;
  startTs: string; // ISO UTC
  endTs: string;   // ISO UTC
  reason?: string; // "OPEN"
  open?: boolean;
}

export interface SlotDTO {
  startTs: string; // ISO UTC
  endTs: string;   // ISO UTC
}

export interface BookRequest {
  professionalId: number;
  patientId: number;
  startTs: string;
  endTs: string;
}

export interface CancelRequest {
  reason: string;
}
