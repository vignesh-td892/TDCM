import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BoqGanttChartComponent } from './boq-gantt-chart.component';

describe('BoqGanttChartComponent', () => {
  let component: BoqGanttChartComponent;
  let fixture: ComponentFixture<BoqGanttChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BoqGanttChartComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(BoqGanttChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
