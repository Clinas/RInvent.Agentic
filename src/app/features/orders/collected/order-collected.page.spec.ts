import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { OrderCollectedPage } from './order-collected.page';

describe('OrderCollectedPage', () => {
  let component: OrderCollectedPage;
  let fixture: ComponentFixture<OrderCollectedPage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(OrderCollectedPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
