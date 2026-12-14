import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultipleBoxes } from './multiple-boxes';

describe('MultipleBoxes', () => {
  let component: MultipleBoxes;
  let fixture: ComponentFixture<MultipleBoxes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MultipleBoxes]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MultipleBoxes);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
