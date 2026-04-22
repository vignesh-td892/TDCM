import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QsFirEligibleComponent } from './qs-fir-eligible.component';

describe('QsFirEligibleComponent', () => {
  let component: QsFirEligibleComponent;
  let fixture: ComponentFixture<QsFirEligibleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QsFirEligibleComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(QsFirEligibleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
