import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QaqcTaskTransferComponent } from './qaqc-task-transfer.component';

describe('QaqcTaskTransferComponent', () => {
  let component: QaqcTaskTransferComponent;
  let fixture: ComponentFixture<QaqcTaskTransferComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QaqcTaskTransferComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(QaqcTaskTransferComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
