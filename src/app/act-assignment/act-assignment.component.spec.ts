import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActAssignmentComponent } from './act-assignment.component';

describe('ActAssignmentComponent', () => {
  let component: ActAssignmentComponent;
  let fixture: ComponentFixture<ActAssignmentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ActAssignmentComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ActAssignmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
