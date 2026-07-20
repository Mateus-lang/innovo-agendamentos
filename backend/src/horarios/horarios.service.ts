import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThan, QueryFailedError, Repository } from 'typeorm';
import { Horario, HorarioStatus } from './entities/horario.entity';
import { Interval } from '@nestjs/schedule';
import { HorariosGateway } from './horarios.gateway';

const LIMITE_MINUTOS_EXPIRACAO = 15;
@Injectable()
export class HorariosService {
  constructor(
    @InjectRepository(Horario)
    private readonly horarioRepository: Repository<Horario>,
    private readonly horariosGateway: HorariosGateway,
  ) {}

  findAll() {
    return this.horarioRepository.find();
  }

  async buscarGrade(data: string, agendaId: number) {
    const horariosGerados = gerarHorarios();
    const horariosOcupados = await this.horarioRepository.find({
      where: { agenda: { id: agendaId }, data },
    });

    const horariosReservados = new Map(
      horariosOcupados.map((horario) => [horario.hora.slice(0, 5), horario]),
    );

    return horariosGerados.map((hora) => {
      const reservado = horariosReservados.get(hora);
      return {
        hora,
        status: reservado ? reservado.status : 'LIVRE',
        id: reservado?.id ?? null,
      };
    });
  }

  async travarHorario(agendaId: number, data: string, hora: string) {
    const reserva = this.horarioRepository.create({
      agenda: { id: agendaId },
      data,
      hora,
      status: HorarioStatus.TRANCADO,
      travadoEm: new Date(),
    });

    try {
      const salvo = await this.horarioRepository.save(reserva);
      this.horariosGateway.notificarAtualizacao(agendaId, data);
      return salvo;
    } catch (error: unknown) {
      if (error instanceof QueryFailedError) {
        const driverError = error.driverError as { code?: string };

        if (driverError.code === 'ER_DUP_ENTRY') {
          throw new ConflictException('Horário já está reservado.');
        }
      }
      throw error;
    }
  }

  async confirmarHorario(horarioId: number) {
    const resultado = await this.horarioRepository.update(
      { id: horarioId, status: HorarioStatus.TRANCADO },
      { status: HorarioStatus.AGENDADO, confirmadoEm: new Date() },
    );

    if (resultado.affected === 0) {
      throw new NotFoundException(
        'Horário não encontrado ou não está trancado.',
      );
    }

    const horario = await this.horarioRepository.findOne({
      where: { id: horarioId },
      relations: { agenda: true },
    });

    if (horario) {
      this.horariosGateway.notificarAtualizacao(
        horario.agenda.id,
        horario.data,
      );
    }

    return { sucesso: true, mensagem: 'Horário confirmado com sucesso.' };
  }

  async listarHorariosAgendados(
    agendaId?: number,
    page = 1,
    limit = 20,
    data?: string,
  ) {
    const hoje = new Date().toISOString().slice(0, 10);

    if (data && !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
      throw new BadRequestException('Data inválida. Use o formato AAAA-MM-DD.');
    }

    if (data && data < hoje) {
      throw new BadRequestException(
        'Não é possível listar agendamentos de datas passadas.',
      );
    }

    const dataSelecionada = data ?? hoje;

    const query = this.horarioRepository
      .createQueryBuilder('horario')
      .leftJoinAndSelect('horario.agenda', 'agenda')
      .where('horario.status = :status', { status: HorarioStatus.AGENDADO })
      .andWhere('horario.data >= :dataSelecionada', { dataSelecionada })
      .orderBy('horario.data', 'ASC')
      .skip((page - 1) * limit)
      .take(limit);

    if (agendaId) {
      query.andWhere('agenda.id = :agendaId', { agendaId });
    }

    const [horarios, total] = await query.getManyAndCount();

    return {
      data: horarios,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  @Interval(30000) // Executa a cada 30 segundos
  async expirarHorariosTravados() {
    const limite = new Date(Date.now() - LIMITE_MINUTOS_EXPIRACAO * 60 * 1000);

    const horariosExpirados = await this.horarioRepository.find({
      where: {
        status: HorarioStatus.TRANCADO,
        travadoEm: LessThan(limite),
      },
      relations: { agenda: true },
    });

    if (horariosExpirados.length === 0) {
      return;
    }

    await this.horarioRepository.remove(horariosExpirados);

    const notificarCliente = new Set<string>();
    for (const horario of horariosExpirados) {
      const key = `${horario.agenda.id}-${horario.data}`;
      if (!notificarCliente.has(key)) {
        notificarCliente.add(key);
        this.horariosGateway.notificarAtualizacao(
          horario.agenda.id,
          horario.data,
        );
      }
    }
  }
}

const HORARIO_INICIO = '07:00';
const HORARIO_FIM = '18:00';
const INTERVALO_MINUTOS = 30;
const ALMOCO = { inicio: '12:00', fim: '13:00' };

function gerarHorarios() {
  const horarios: string[] = [];
  let [h, m] = HORARIO_INICIO.split(':').map(Number);
  const [hFim, mFim] = HORARIO_FIM.split(':').map(Number);

  while (h < hFim || (h === hFim && m < mFim)) {
    const horarioAtual = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
    const almoco = horarioAtual >= ALMOCO.inicio && horarioAtual < ALMOCO.fim;

    if (!almoco) {
      horarios.push(horarioAtual);
    }

    m += INTERVALO_MINUTOS;
    if (m >= 60) {
      m -= 60;
      h++;
    }
  }
  return horarios;
}
