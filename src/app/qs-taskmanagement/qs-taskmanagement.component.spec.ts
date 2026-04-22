import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QsTaskmanagementComponent } from './qs-taskmanagement.component';

describe('QsTaskmanagementComponent', () => {
  let component: QsTaskmanagementComponent;
  let fixture: ComponentFixture<QsTaskmanagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QsTaskmanagementComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(QsTaskmanagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
