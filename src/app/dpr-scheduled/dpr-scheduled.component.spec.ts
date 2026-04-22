import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DprScheduledComponent } from './dpr-scheduled.component';

describe('DprScheduledComponent', () => {
  let component: DprScheduledComponent;
  let fixture: ComponentFixture<DprScheduledComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DprScheduledComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DprScheduledComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
