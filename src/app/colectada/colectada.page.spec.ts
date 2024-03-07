import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ColectadaPage } from './colectada.page';

describe('ColectadaPage', () => {
  let component: ColectadaPage;
  let fixture: ComponentFixture<ColectadaPage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(ColectadaPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
