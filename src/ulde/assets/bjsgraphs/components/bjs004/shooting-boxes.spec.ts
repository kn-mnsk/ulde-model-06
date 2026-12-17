import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShootingBoxes } from './shooting-boxes';

describe('ShootingBoxes', () => {
  let component: ShootingBoxes;
  let fixture: ComponentFixture<ShootingBoxes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShootingBoxes]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ShootingBoxes);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
