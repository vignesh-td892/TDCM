import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QsMirEligibleComponent } from './qs-mir-eligible.component';

describe('QsMirEligibleComponent', () => {
  let component: QsMirEligibleComponent;
  let fixture: ComponentFixture<QsMirEligibleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QsMirEligibleComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(QsMirEligibleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
