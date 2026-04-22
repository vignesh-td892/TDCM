import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManpowerOverviewComponent } from './manpower-overview.component';

describe('ManpowerOverviewComponent', () => {
  let component: ManpowerOverviewComponent;
  let fixture: ComponentFixture<ManpowerOverviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManpowerOverviewComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ManpowerOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
