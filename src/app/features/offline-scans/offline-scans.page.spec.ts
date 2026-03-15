import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ScanReportsPage } from './scan-reports.page';

describe('ScanReportsPage', () => {
  let component: ScanReportsPage;
  let fixture: ComponentFixture<ScanReportsPage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(ScanReportsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
