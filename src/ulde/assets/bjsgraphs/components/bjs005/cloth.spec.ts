import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Cloth } from './cloth';

describe('Cloth', () => {
  let component: Cloth;
  let fixture: ComponentFixture<Cloth>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Cloth]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Cloth);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
