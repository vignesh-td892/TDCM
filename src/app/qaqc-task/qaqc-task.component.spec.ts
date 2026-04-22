import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QaqcTaskComponent } from './qaqc-task.component';

describe('QaqcTaskComponent', () => {
  let component: QaqcTaskComponent;
  let fixture: ComponentFixture<QaqcTaskComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QaqcTaskComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(QaqcTaskComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
