import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DprStatusComponent } from './dpr-status.component';

describe('DprStatusComponent', () => {
  let component: DprStatusComponent;
  let fixture: ComponentFixture<DprStatusComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DprStatusComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DprStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
