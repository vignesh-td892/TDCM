import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MirBreakdownComponent } from './mir-breakdown.component';

describe('MirBreakdownComponent', () => {
  let component: MirBreakdownComponent;
  let fixture: ComponentFixture<MirBreakdownComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MirBreakdownComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MirBreakdownComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
