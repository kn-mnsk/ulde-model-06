import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SimpleScene } from './simple-scene';

describe('SimpleScene', () => {
  let component: SimpleScene;
  let fixture: ComponentFixture<SimpleScene>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SimpleScene]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SimpleScene);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
