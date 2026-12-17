import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Softball } from './softball';

describe('Softball', () => {
  let component: Softball;
  let fixture: ComponentFixture<Softball>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Softball]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Softball);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
