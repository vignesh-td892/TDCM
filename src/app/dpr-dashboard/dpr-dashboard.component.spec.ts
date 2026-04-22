import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DprDashboardComponent } from './dpr-dashboard.component';

describe('DprDashboardComponent', () => {
  let component: DprDashboardComponent;
  let fixture: ComponentFixture<DprDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DprDashboardComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DprDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
