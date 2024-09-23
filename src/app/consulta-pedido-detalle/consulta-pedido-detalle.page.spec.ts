import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConsultaPedidoDetallePage } from './consulta-pedido-detalle.page';

describe('ConsultaPedidoDetallePage', () => {
  let component: ConsultaPedidoDetallePage;
  let fixture: ComponentFixture<ConsultaPedidoDetallePage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(ConsultaPedidoDetallePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
