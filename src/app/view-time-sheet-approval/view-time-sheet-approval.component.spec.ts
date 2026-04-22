import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewTimeSheetApprovalComponent } from './view-time-sheet-approval.component';

describe('ViewTimeSheetApprovalComponent', () => {
  let component: ViewTimeSheetApprovalComponent;
  let fixture: ComponentFixture<ViewTimeSheetApprovalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ViewTimeSheetApprovalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ViewTimeSheetApprovalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
