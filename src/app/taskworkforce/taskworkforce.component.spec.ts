import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaskworkforceComponent } from './taskworkforce.component';

describe('TaskworkforceComponent', () => {
  let component: TaskworkforceComponent;
  let fixture: ComponentFixture<TaskworkforceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskworkforceComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(TaskworkforceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
