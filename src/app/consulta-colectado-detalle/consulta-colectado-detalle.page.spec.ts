import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConsultaColectadoDetallePage } from './consulta-colectado-detalle.page';

describe('ConsultaColectadoDetallePage', () => {
  let component: ConsultaColectadoDetallePage;
  let fixture: ComponentFixture<ConsultaColectadoDetallePage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(ConsultaColectadoDetallePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
