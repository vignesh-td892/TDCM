import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QaqcDprComponent } from './qaqc-dpr.component';

describe('QaqcDprComponent', () => {
  let component: QaqcDprComponent;
  let fixture: ComponentFixture<QaqcDprComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QaqcDprComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(QaqcDprComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
