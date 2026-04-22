import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QsProjectDetailsComponent } from './qs-project-details.component';

describe('QsProjectDetailsComponent', () => {
  let component: QsProjectDetailsComponent;
  let fixture: ComponentFixture<QsProjectDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QsProjectDetailsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(QsProjectDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
