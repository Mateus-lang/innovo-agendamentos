import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HorarioSlot, RespostaHorariosAgendados } from '../models/horario.model';

@Injectable({ providedIn: 'root' })
export class HorariosService {
  constructor(private readonly http: HttpClient) {}

  buscarGradeHorarios(agendaId: number, data: string) {
    const apiUrl = `http://localhost:3000/horarios/grade?agendaId=${agendaId}&data=${data}`;
    return this.http.get<HorarioSlot[]>(apiUrl);
  }

  travarHorario(agendaId: number, data: string, hora: string): Observable<HorarioSlot> {
    const apiUrl = 'http://localhost:3000/horarios/travar';
    return this.http.post<HorarioSlot>(apiUrl, { agendaId, data, hora });
  }
  confirmarHorario(id: number) {
    return this.http.patch(`http://localhost:3000/horarios/${id}/confirmar`, {});
  }

  listarHorariosAgendados(
    agendaId: number | undefined,
    page: number,
    limit: number,
    data?: string,
  ) {
    // agendaId só entra na query string quando informado, para listar de todas as agendas por padrão
    let apiUrl = `http://localhost:3000/horarios/agendados?page=${page}&limit=${limit}`;
    if (agendaId) {
      apiUrl += `&agendaId=${agendaId}`;
    }
    if (data) {
      apiUrl += `&data=${data}`;
    }
    return this.http.get<RespostaHorariosAgendados>(apiUrl);
  }
}
