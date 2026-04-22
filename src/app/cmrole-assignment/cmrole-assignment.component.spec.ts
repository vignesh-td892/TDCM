import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CmroleAssignmentComponent } from './cmrole-assignment.component';

describe('CmroleAssignmentComponent', () => {
  let component: CmroleAssignmentComponent;
  let fixture: ComponentFixture<CmroleAssignmentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CmroleAssignmentComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CmroleAssignmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
