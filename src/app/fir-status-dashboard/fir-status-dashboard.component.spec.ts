import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FirStatusDashboardComponent } from './fir-status-dashboard.component';

describe('FirStatusDashboardComponent', () => {
  let component: FirStatusDashboardComponent;
  let fixture: ComponentFixture<FirStatusDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FirStatusDashboardComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(FirStatusDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
