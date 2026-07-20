import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('agendas')
export class Agenda {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 100 })
  nome!: string;
}
