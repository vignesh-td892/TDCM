import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MirStatusDashboardComponent } from './mir-status-dashboard.component';

describe('MirStatusDashboardComponent', () => {
  let component: MirStatusDashboardComponent;
  let fixture: ComponentFixture<MirStatusDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MirStatusDashboardComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MirStatusDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
