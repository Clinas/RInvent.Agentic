import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ChamberTransferPage } from './chamber-transfer.page';

describe('ChamberTransferPage', () => {
  let component: ChamberTransferPage;
  let fixture: ComponentFixture<ChamberTransferPage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(ChamberTransferPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
