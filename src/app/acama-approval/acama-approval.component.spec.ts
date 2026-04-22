import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AcamaApprovalComponent } from './acama-approval.component';

describe('AcamaApprovalComponent', () => {
  let component: AcamaApprovalComponent;
  let fixture: ComponentFixture<AcamaApprovalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AcamaApprovalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AcamaApprovalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
