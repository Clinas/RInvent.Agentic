import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { OrdersReportPage } from './orders-report.page';

describe('OrdersReportPage', () => {
  let component: OrdersReportPage;
  let fixture: ComponentFixture<OrdersReportPage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(OrdersReportPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
