import { IsDateString, IsInt, Matches } from 'class-validator';

export class TravarHorarioDto {
  @IsInt()
  agendaId!: number;

  @IsDateString()
  data!: string;

  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/)
  hora!: string;
}
