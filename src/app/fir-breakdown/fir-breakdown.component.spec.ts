import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FirBreakdownComponent } from './fir-breakdown.component';

describe('FirBreakdownComponent', () => {
  let component: FirBreakdownComponent;
  let fixture: ComponentFixture<FirBreakdownComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FirBreakdownComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(FirBreakdownComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
