import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FirGrnComponent } from './fir-grn.component';

describe('FirGrnComponent', () => {
  let component: FirGrnComponent;
  let fixture: ComponentFixture<FirGrnComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FirGrnComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(FirGrnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
