import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PedidoDetallesPage } from './pedido-detalles.page';

describe('PedidoDetallesPage', () => {
  let component: PedidoDetallesPage;
  let fixture: ComponentFixture<PedidoDetallesPage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(PedidoDetallesPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
