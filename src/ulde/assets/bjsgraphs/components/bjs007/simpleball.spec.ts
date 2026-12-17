import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Simpleball } from './simpleball';

describe('Simpleball', () => {
  let component: Simpleball;
  let fixture: ComponentFixture<Simpleball>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Simpleball]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Simpleball);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
