import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QsFirCalculationComponent } from './qs-fir-calculation.component';

describe('QsFirCalculationComponent', () => {
  let component: QsFirCalculationComponent;
  let fixture: ComponentFixture<QsFirCalculationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QsFirCalculationComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(QsFirCalculationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
