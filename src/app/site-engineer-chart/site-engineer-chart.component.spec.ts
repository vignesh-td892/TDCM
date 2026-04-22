import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SiteEngineerChartComponent } from './site-engineer-chart.component';

describe('SiteEngineerChartComponent', () => {
  let component: SiteEngineerChartComponent;
  let fixture: ComponentFixture<SiteEngineerChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SiteEngineerChartComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SiteEngineerChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
