import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QsReportComponent } from './qs-report.component';

describe('QsReportComponent', () => {
  let component: QsReportComponent;
  let fixture: ComponentFixture<QsReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QsReportComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(QsReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
