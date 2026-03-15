import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { CollectionDetailReportPage } from './collection-detail-report.page';

describe('CollectionDetailReportPage', () => {
  let component: CollectionDetailReportPage;
  let fixture: ComponentFixture<CollectionDetailReportPage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(CollectionDetailReportPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
