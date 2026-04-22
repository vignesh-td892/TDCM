import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QsDashboardComponent } from './qs-dashboard.component';

describe('QsDashboardComponent', () => {
  let component: QsDashboardComponent;
  let fixture: ComponentFixture<QsDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QsDashboardComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(QsDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
