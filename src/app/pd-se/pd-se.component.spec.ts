import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PdSeComponent } from './pd-se.component';

describe('PdSeComponent', () => {
  let component: PdSeComponent;
  let fixture: ComponentFixture<PdSeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PdSeComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PdSeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
