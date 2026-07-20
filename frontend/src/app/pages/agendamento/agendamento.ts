import { Component, OnInit, signal } from '@angular/core';
import { AgendasService } from '../../services/agendas.service';
import { Agenda } from '../../models/agenda.model';
import { HorarioSlot } from '../../models/horario.model';
import { HorariosService } from '../../services/horarios.service';
import { forkJoin } from 'rxjs';
import { HorariosSocketService } from '../../services/horarios-socket.service';

@Component({
  selector: 'app-agendamento',
  imports: [],
  templateUrl: './agendamento.html',
  styleUrl: './agendamento.css',
})
export class Agendamento implements OnInit {
  agendas = signal<Agenda[]>([]);
  grade = signal<HorarioSlot[]>([]);
  horariosSelecionados = signal<HorarioSlot[]>([]);

  agendaSelecionada: number | null = null;
  private dataSelecionada: string | null = null;
  // Data de hoje (YYYY-MM-DD), usada como min/valor inicial do input de data no template
  readonly hoje = signal(new Date().toISOString().slice(0, 10));

  constructor(
    private readonly agendaService: AgendasService,
    private readonly horariosService: HorariosService,
    private readonly horariosSocketService: HorariosSocketService,
  ) {}

  ngOnInit() {
    this.agendaService.listarAgendas().subscribe((dados) => {
      this.agendas.set(dados);
    });

    this.horariosSocketService.aoAtualizar().subscribe(({ agendaId, data }) => {
      if (
        this.agendaSelecionada !== null &&
        this.dataSelecionada !== null &&
        this.agendaSelecionada === agendaId &&
        this.dataSelecionada === data
      ) {
        this.horariosService
          .buscarGradeHorarios(this.agendaSelecionada, this.dataSelecionada)
          .subscribe((grade) => this.grade.set(grade));
      }
    });
  }

  buscarGrade(agendaId: string, data: string) {
    if (!agendaId) {
      alert('Selecione uma agenda antes de buscar.');
      return;
    }
    if (!data) return;

    this.agendaSelecionada = Number(agendaId);
    this.dataSelecionada = data;
    this.horariosService.buscarGradeHorarios(Number(agendaId), data).subscribe((grade) => {
      this.grade.set(grade);
      this.horariosSocketService.entrarSala(this.agendaSelecionada!, this.dataSelecionada!);
    });
  }

  selecionarHorario(slot: HorarioSlot) {
    if (slot.status !== 'LIVRE') return;
    // Guard de nulidade só para satisfazer o TypeScript (na prática nunca ocorre,
    // pois um slot só existe em grade() depois que buscarGrade preenche esses campos).
    if (this.agendaSelecionada === null || this.dataSelecionada === null) return;

    this.horariosService
      .travarHorario(this.agendaSelecionada, this.dataSelecionada, slot.hora)
      .subscribe({
        next: (horarioSalvo) => {
          const slotAtualizado = { ...slot, status: 'TRANCADO' as const, id: horarioSalvo.id };
          // .update() (não .set()) porque o novo array depende do estado atual da signal;
          // .map() + spread troca só o item travado, sem mutar os demais.
          this.grade.update((atual) =>
            atual.map((item) => (item.hora === slot.hora ? slotAtualizado : item)),
          );

          this.horariosSelecionados.update((atual) => [...atual, slotAtualizado]);
        },
        error: () => {
          // 409 do backend: outro atendente travou esse horário antes.
          alert('Esse horário acabou de ser travado por outro atendente.');
        },
      });
  }

  confirmarAgendamentos() {
    const idsParaConfirmar = this.horariosSelecionados()
      .map((slot) => slot.id)
      .filter((id): id is number => id !== null);
    if (idsParaConfirmar.length === 0) {
      alert('Nenhum horário selecionado para confirmar.');
      return;
    }

    forkJoin(idsParaConfirmar.map((id) => this.horariosService.confirmarHorario(id))).subscribe({
      next: () => {
        this.grade.update((atual) =>
          atual.map((item) =>
            idsParaConfirmar.includes(item.id ?? -1)
              ? { ...item, status: 'AGENDADO' as const }
              : item,
          ),
        );
        console.log('Agendamentos confirmados com sucesso.');
        this.horariosSelecionados.set([]);
      },
      error: () => {
        alert('Erro ao confirmar agendamentos.');
      },
    });
  }
}
