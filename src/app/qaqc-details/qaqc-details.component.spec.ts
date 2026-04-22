import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QaqcDetailsComponent } from './qaqc-details.component';

describe('QaqcDetailsComponent', () => {
  let component: QaqcDetailsComponent;
  let fixture: ComponentFixture<QaqcDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QaqcDetailsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(QaqcDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
