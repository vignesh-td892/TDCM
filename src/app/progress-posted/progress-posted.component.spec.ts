import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProgressPostedComponent } from './progress-posted.component';

describe('ProgressPostedComponent', () => {
  let component: ProgressPostedComponent;
  let fixture: ComponentFixture<ProgressPostedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProgressPostedComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ProgressPostedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
