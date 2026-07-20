import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HorariosAgendados } from './horarios-agendados';

describe('HorariosAgendados', () => {
  let component: HorariosAgendados;
  let fixture: ComponentFixture<HorariosAgendados>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HorariosAgendados] }).compileComponents();
    fixture = TestBed.createComponent(HorariosAgendados);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
