import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { OrderMainReportPage } from './order-main-report.page';

describe('OrderMainReportPage', () => {
  let component: OrderMainReportPage;
  let fixture: ComponentFixture<OrderMainReportPage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(OrderMainReportPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
