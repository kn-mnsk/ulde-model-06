import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SimpleBox } from './simple-box';

describe('SimpleBox', () => {
  let component: SimpleBox;
  let fixture: ComponentFixture<SimpleBox>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SimpleBox]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SimpleBox);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
