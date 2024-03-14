import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PedidoColectadosPage } from './pedido-colectados.page';

describe('PedidoColectadosPage', () => {
  let component: PedidoColectadosPage;
  let fixture: ComponentFixture<PedidoColectadosPage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(PedidoColectadosPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
