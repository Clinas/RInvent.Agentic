import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TruckCollectionReportPage } from './truck-collection-report.page';

describe('TruckCollectionReportPage', () => {
  let component: TruckCollectionReportPage;
  let fixture: ComponentFixture<TruckCollectionReportPage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(TruckCollectionReportPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
