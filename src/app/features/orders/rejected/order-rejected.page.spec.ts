import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { OrderRejectedPage } from './order-rejected.page';

describe('PedidoRechazadosPage', () => {
  let component: OrderRejectedPage;
  let fixture: ComponentFixture<OrderRejectedPage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(OrderRejectedPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
