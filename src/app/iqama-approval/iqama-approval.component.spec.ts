import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IqamaApprovalComponent } from './iqama-approval.component';

describe('IqamaApprovalComponent', () => {
  let component: IqamaApprovalComponent;
  let fixture: ComponentFixture<IqamaApprovalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IqamaApprovalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(IqamaApprovalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
