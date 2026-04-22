import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PdSeTimesheetApprovalComponent } from './pd-se-timesheet-approval.component';

describe('PdSeTimesheetApprovalComponent', () => {
  let component: PdSeTimesheetApprovalComponent;
  let fixture: ComponentFixture<PdSeTimesheetApprovalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PdSeTimesheetApprovalComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(PdSeTimesheetApprovalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
