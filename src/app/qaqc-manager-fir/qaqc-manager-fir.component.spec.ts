import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QaqcManagerFirComponent } from './qaqc-manager-fir.component';

describe('QaqcManagerFirComponent', () => {
  let component: QaqcManagerFirComponent;
  let fixture: ComponentFixture<QaqcManagerFirComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QaqcManagerFirComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(QaqcManagerFirComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
