import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DprReportComponent } from './dpr-report.component';

describe('DprReportComponent', () => {
  let component: DprReportComponent;
  let fixture: ComponentFixture<DprReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DprReportComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DprReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
