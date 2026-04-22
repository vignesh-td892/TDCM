import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PdQcComponent } from './pd-qc.component';

describe('PdQcComponent', () => {
  let component: PdQcComponent;
  let fixture: ComponentFixture<PdQcComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PdQcComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PdQcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
