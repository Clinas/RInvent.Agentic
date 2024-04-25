import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LandingFrigorificoPage } from './landing-frigorifico.page';

describe('LandingFrigorificoPage', () => {
  let component: LandingFrigorificoPage;
  let fixture: ComponentFixture<LandingFrigorificoPage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(LandingFrigorificoPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
