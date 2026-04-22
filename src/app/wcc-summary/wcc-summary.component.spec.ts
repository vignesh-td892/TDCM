import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WccSummaryComponent } from './wcc-summary.component';

describe('WccSummaryComponent', () => {
  let component: WccSummaryComponent;
  let fixture: ComponentFixture<WccSummaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WccSummaryComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(WccSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
