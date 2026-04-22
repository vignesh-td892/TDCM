import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QaqcComponent } from './qaqc.component';

describe('QaqcComponent', () => {
  let component: QaqcComponent;
  let fixture: ComponentFixture<QaqcComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QaqcComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(QaqcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
