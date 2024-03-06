import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CambioCamaraPage } from './cambio-camara.page';

describe('CambioCamaraPage', () => {
  let component: CambioCamaraPage;
  let fixture: ComponentFixture<CambioCamaraPage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(CambioCamaraPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
