import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QaqcMappingComponent } from './qaqc-mapping.component';

describe('QaqcMappingComponent', () => {
  let component: QaqcMappingComponent;
  let fixture: ComponentFixture<QaqcMappingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QaqcMappingComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(QaqcMappingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
