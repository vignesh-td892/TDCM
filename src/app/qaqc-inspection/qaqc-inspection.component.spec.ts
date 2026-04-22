import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QaqcInspectionComponent } from './qaqc-inspection.component';

describe('QaqcInspectionComponent', () => {
  let component: QaqcInspectionComponent;
  let fixture: ComponentFixture<QaqcInspectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QaqcInspectionComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(QaqcInspectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
