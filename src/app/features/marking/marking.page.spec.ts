import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { MarkingPage } from './marking.page';

describe('MarkingPage', () => {
  let component: MarkingPage;
  let fixture: ComponentFixture<MarkingPage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(MarkingPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
