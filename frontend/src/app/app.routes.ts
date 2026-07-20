import { Routes } from '@angular/router';
import { Agendamento } from './pages/agendamento/agendamento';
import { HorariosAgendados } from './pages/horarios-agendados/horarios-agendados';

export const routes: Routes = [
  {
    path: '',
    component: Agendamento,
  },
  {
    path: 'agendados',
    component: HorariosAgendados,
  },
];
