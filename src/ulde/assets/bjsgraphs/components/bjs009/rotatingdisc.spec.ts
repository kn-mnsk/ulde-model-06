import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Rotatingdisc } from './rotatingdisc';

describe('Rotatingdisc', () => {
  let component: Rotatingdisc;
  let fixture: ComponentFixture<Rotatingdisc>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Rotatingdisc]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Rotatingdisc);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
