import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ColectadaSinPedidoPage } from './colectada-sin-pedido.page';

describe('ColectadaSinPedidoPage', () => {
  let component: ColectadaSinPedidoPage;
  let fixture: ComponentFixture<ColectadaSinPedidoPage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(ColectadaSinPedidoPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
