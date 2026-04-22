import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QaqcMirComponent } from './qaqc-mir.component';

describe('QaqcMirComponent', () => {
  let component: QaqcMirComponent;
  let fixture: ComponentFixture<QaqcMirComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QaqcMirComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(QaqcMirComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
