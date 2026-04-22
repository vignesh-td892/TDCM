import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QsBoqComponent } from './qs-boq.component';

describe('QsBoqComponent', () => {
  let component: QsBoqComponent;
  let fixture: ComponentFixture<QsBoqComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QsBoqComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(QsBoqComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
