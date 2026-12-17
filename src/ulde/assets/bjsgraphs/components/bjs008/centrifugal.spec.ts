import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Centrifugal } from './centrifugal';

describe('Centrifugal', () => {
  let component: Centrifugal;
  let fixture: ComponentFixture<Centrifugal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Centrifugal]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Centrifugal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
