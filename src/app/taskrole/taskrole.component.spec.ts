import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaskroleComponent } from './taskrole.component';

describe('TaskroleComponent', () => {
  let component: TaskroleComponent;
  let fixture: ComponentFixture<TaskroleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskroleComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(TaskroleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
