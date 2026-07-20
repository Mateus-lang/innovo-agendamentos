import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { HorariosService } from './horarios.service';
import { TravarHorarioDto } from './dto/travar-horario.dto';

@Controller('horarios')
export class HorariosController {
  constructor(private readonly horariosService: HorariosService) {}

  @Get()
  findAll() {
    return this.horariosService.findAll();
  }

  @Get('grade')
  buscarGrade(
    @Query('agendaId') agendaId: string,
    @Query('data') data: string,
  ) {
    return this.horariosService.buscarGrade(data, Number(agendaId));
  }

  @Post('travar')
  async travarHorario(@Body() travarHorarioDto: TravarHorarioDto) {
    const { agendaId, data, hora } = travarHorarioDto;
    return this.horariosService.travarHorario(agendaId, data, hora);
  }

  @Patch(':id/confirmar')
  async confirmarHorario(@Param('id') id: string) {
    return this.horariosService.confirmarHorario(Number(id));
  }

  @Get('agendados')
  async listarAgendados(
    @Query('agendaId') agendaId: string,
    @Query('page') page: string,
    @Query('limit') limit: string,
    @Query('data') data: string,
  ) {
    return this.horariosService.listarHorariosAgendados(
      agendaId ? Number(agendaId) : undefined,
      page ? Number(page) : undefined,
      limit ? Number(limit) : undefined,
      data,
    );
  }
}
