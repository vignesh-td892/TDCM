import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomizedDprReportsComponent } from './customized-dpr-reports.component';

describe('CustomizedDprReportsComponent', () => {
  let component: CustomizedDprReportsComponent;
  let fixture: ComponentFixture<CustomizedDprReportsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomizedDprReportsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CustomizedDprReportsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
