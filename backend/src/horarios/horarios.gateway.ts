import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({ cors: { origin: '*' } })
export class HorariosGateway {
  @WebSocketServer()
  server!: Server;

  @SubscribeMessage('entrarSala')
  async handleEntrarSala(
    @MessageBody() data: { agendaId: number; data: string },
    @ConnectedSocket() client: Socket,
  ) {
    const sala = `agenda:${data.agendaId}-${data.data}`;
    console.log('[entrarSala] cliente entrando na sala:', sala);
    await client.join(sala);
  }

  notificarAtualizacao(agendaId: number, data: string) {
    const sala = `agenda:${agendaId}-${data}`;
    console.log('[notificarAtualizacao] emitindo pra sala:', sala);
    this.server.to(sala).emit('atualizacaoHorarios', { agendaId, data });
  }
}
