import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProjectSummaryOverviewComponent } from './project-summary-overview.component';

describe('ProjectSummaryOverviewComponent', () => {
  let component: ProjectSummaryOverviewComponent;
  let fixture: ComponentFixture<ProjectSummaryOverviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectSummaryOverviewComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ProjectSummaryOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
