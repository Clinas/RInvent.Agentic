import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConsultaPedidosPage } from './consulta-pedidos.page';

describe('ConsultaPedidosPage', () => {
  let component: ConsultaPedidosPage;
  let fixture: ComponentFixture<ConsultaPedidosPage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(ConsultaPedidosPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
