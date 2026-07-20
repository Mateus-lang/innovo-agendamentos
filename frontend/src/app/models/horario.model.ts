import { Agenda } from './agenda.model';

export interface HorarioSlot {
  hora: string;
  status: 'LIVRE' | 'TRANCADO' | 'AGENDADO';
  id: number | null;
}

export interface HorarioAgendado {
  id: number;
  agenda: Agenda;
  data: string;
  hora: string;
}

export interface RespostaHorariosAgendados {
  data: HorarioAgendado[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
