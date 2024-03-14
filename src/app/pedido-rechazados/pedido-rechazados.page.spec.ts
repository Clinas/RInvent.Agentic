import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PedidoRechazadosPage } from './pedido-rechazados.page';

describe('PedidoRechazadosPage', () => {
  let component: PedidoRechazadosPage;
  let fixture: ComponentFixture<PedidoRechazadosPage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(PedidoRechazadosPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
