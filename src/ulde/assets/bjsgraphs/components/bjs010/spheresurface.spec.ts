import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Spheresurface } from './spheresurface';

describe('Spheresurface', () => {
  let component: Spheresurface;
  let fixture: ComponentFixture<Spheresurface>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Spheresurface]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Spheresurface);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
