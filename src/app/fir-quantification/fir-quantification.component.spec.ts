import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FirQuantificationComponent } from './fir-quantification.component';

describe('FirQuantificationComponent', () => {
  let component: FirQuantificationComponent;
  let fixture: ComponentFixture<FirQuantificationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FirQuantificationComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(FirQuantificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
