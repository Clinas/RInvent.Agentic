import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AsignacionMarcaPage } from './asignacion-marca.page';

describe('AsignacionMarcaPage', () => {
  let component: AsignacionMarcaPage;
  let fixture: ComponentFixture<AsignacionMarcaPage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(AsignacionMarcaPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
