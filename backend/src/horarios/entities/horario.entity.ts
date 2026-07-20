import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { Agenda } from '../../agendas/entities/agenda.entity';

export enum HorarioStatus {
  TRANCADO = 'TRANCADO',
  AGENDADO = 'AGENDADO',
}

@Entity('horarios')
@Unique(['agenda', 'data', 'hora'])
export class Horario {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Agenda)
  @JoinColumn({ name: 'agenda_id' })
  agenda!: Agenda;

  @Column({ type: 'date' })
  data!: string;

  @Column({ type: 'time' })
  hora!: string;

  @Column({
    type: 'enum',
    enum: HorarioStatus,
    default: HorarioStatus.TRANCADO,
  })
  status!: HorarioStatus;

  @Column({ name: 'travado_em', type: 'datetime', nullable: true })
  travadoEm!: Date | null;

  @Column({ name: 'confirmado_em', type: 'datetime', nullable: true })
  confirmadoEm!: Date | null;

  @CreateDateColumn({ name: 'criado_em', type: 'datetime' })
  criadoEm!: Date;

  @UpdateDateColumn({ name: 'atualizado_em', type: 'datetime' })
  atualizadoEm!: Date;
}
