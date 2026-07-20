import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Agenda } from '../models/agenda.model';



@Injectable({ providedIn: 'root' })
export class AgendasService {
  private readonly apiUrl = 'http://localhost:3000/agendas';

  constructor(private readonly http: HttpClient) {}

  listarAgendas() {
    return this.http.get<Agenda[]>(this.apiUrl);
  }
}
