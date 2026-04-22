import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BoqVoCoSummaryComponent } from './boq-vo-co-summary.component';

describe('BoqVoCoSummaryComponent', () => {
  let component: BoqVoCoSummaryComponent;
  let fixture: ComponentFixture<BoqVoCoSummaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BoqVoCoSummaryComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(BoqVoCoSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
