import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SiteengineerAssignmentComponent } from './siteengineer-assignment.component';

describe('SiteengineerAssignmentComponent', () => {
  let component: SiteengineerAssignmentComponent;
  let fixture: ComponentFixture<SiteengineerAssignmentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SiteengineerAssignmentComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SiteengineerAssignmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
