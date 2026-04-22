import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QsBoqItemSelectionComponent } from './qs-boq-item-selection.component';

describe('QsBoqItemSelectionComponent', () => {
  let component: QsBoqItemSelectionComponent;
  let fixture: ComponentFixture<QsBoqItemSelectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QsBoqItemSelectionComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(QsBoqItemSelectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
