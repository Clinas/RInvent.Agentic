import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LandingColectadaPage } from './landing-colectada.page';

describe('LandingColectadaPage', () => {
  let component: LandingColectadaPage;
  let fixture: ComponentFixture<LandingColectadaPage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(LandingColectadaPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
