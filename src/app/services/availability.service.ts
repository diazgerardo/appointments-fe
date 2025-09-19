import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BlockDTO, SlotDTO } from '../models';

@Injectable({ providedIn: 'root' })
export class AvailabilityService {
  #http = inject(HttpClient);

  addOpenBlock(proId: number, startIso: string, endIso: string, reason = 'OPEN') {
    const body: Partial<BlockDTO> = { professionalId: proId, startTs: startIso, endTs: endIso, reason };
    return this.#http.post<BlockDTO>(`/api/professionals/${proId}/availability/blocks`, body);
  }

  removeBlock(proId: number, blockId: string) {
    return this.#http.delete<void>(`/api/professionals/${proId}/availability/blocks/${blockId}`);
  }

  slots(proId: number, fromIso: string, toIso: string, slotMinutes = 30) {
    return this.#http.get<SlotDTO[]>(`/api/professionals/${proId}/slots`, {
      params: { from: fromIso, to: toIso, slotMinutes }
    });
  }
}
