import { Injectable } from '@angular/core';
import { fromEvent } from 'rxjs';
import { io, Socket } from 'socket.io-client';

@Injectable({ providedIn: 'root' })
export class HorariosSocketService {
  private readonly socketUrl: Socket = io('http://localhost:3000');

  entrarSala(agendaId: number, data: string) {
    this.socketUrl.emit('entrarSala', { agendaId, data });
  }

  aoAtualizar() {
    return fromEvent<{ agendaId: number; data: string }>(this.socketUrl, 'atualizacaoHorarios');
  }
}
