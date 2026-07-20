import { Component, OnInit, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { AgendasService } from '../../services/agendas.service';
import { HorariosService } from '../../services/horarios.service';
import { Agenda } from '../../models/agenda.model';
import { HorarioAgendado } from '../../models/horario.model';

@Component({
  selector: 'app-horarios-agendados',
  imports: [],
  templateUrl: './horarios-agendados.html',
  styleUrl: './horarios-agendados.css',
})
export class HorariosAgendados implements OnInit {
  agendas = signal<Agenda[]>([]);
  horarios = signal<HorarioAgendado[]>([]);
  paginaAtual = signal(1);
  totalPaginas = signal(1);
  // Data de hoje (YYYY-MM-DD), usada como min/valor inicial do input de data no template
  readonly hoje = signal(new Date().toISOString().slice(0, 10));

  private readonly limite = 10;
  // Filtro usado na última busca, reaproveitado pelos botões de paginação
  private agendaIdAtual: number | undefined = undefined;
  // Idem para o filtro de data, reaproveitado pelos botões de paginação
  private dataAtual: string | undefined = undefined;

  constructor(
    private readonly agendaService: AgendasService,
    private readonly horariosService: HorariosService,
  ) {}

  ngOnInit() {
    this.agendaService.listarAgendas().subscribe((dados) => {
      this.agendas.set(dados);
    });
  }

  buscar(agendaIdSelecionado: string, data: string) {
    this.agendaIdAtual = agendaIdSelecionado ? Number(agendaIdSelecionado) : undefined;
    // Fallback para hoje caso o campo de data tenha sido limpo manualmente
    this.dataAtual = data || this.hoje();
    this.buscarPagina(1);
  }

  irParaPaginaAnterior() {
    if (this.paginaAtual() > 1) {
      this.buscarPagina(this.paginaAtual() - 1);
    }
  }

  irParaProximaPagina() {
    if (this.paginaAtual() < this.totalPaginas()) {
      this.buscarPagina(this.paginaAtual() + 1);
    }
  }

  private buscarPagina(pagina: number) {
    this.horariosService
      .listarHorariosAgendados(this.agendaIdAtual, pagina, this.limite, this.dataAtual)
      .subscribe({
        next: (resposta) => {
          this.horarios.set(resposta.data);
          this.paginaAtual.set(resposta.page);
          // Fallback para 1 evita indicador "0/0" quando não há nenhum resultado
          this.totalPaginas.set(resposta.totalPages || 1);
        },
        error: (erro: HttpErrorResponse) => {
          // 400 = data inválida/passada rejeitada pelo backend; exibe a mensagem vinda da API
          if (erro.status === 400) {
            alert(erro.error?.message ?? 'Requisição inválida.');
          } else {
            alert('Erro ao buscar horários agendados.');
          }
        },
      });
  }
}
