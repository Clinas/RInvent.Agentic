import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { CollectionNoOrderPage } from './collection-no-order.page';

describe('CollectionNoOrderPage', () => {
  let component: CollectionNoOrderPage;
  let fixture: ComponentFixture<CollectionNoOrderPage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(CollectionNoOrderPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
