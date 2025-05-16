import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConsultaColectadoCamionDetallePage } from './consulta-colectado-camion-detalle.page';

describe('ConsultaColectadoCamionDetallePage', () => {
  let component: ConsultaColectadoCamionDetallePage;
  let fixture: ComponentFixture<ConsultaColectadoCamionDetallePage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(ConsultaColectadoCamionDetallePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
