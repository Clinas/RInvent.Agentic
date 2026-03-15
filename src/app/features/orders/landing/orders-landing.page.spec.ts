import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { OrdersLandingPage } from './orders-landing.page';

describe('OrdersLandingPage', () => {
  let component: OrdersLandingPage;
  let fixture: ComponentFixture<OrdersLandingPage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(OrdersLandingPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
