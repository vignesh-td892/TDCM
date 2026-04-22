import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BoqVoCoOrderComponent } from './boq-vo-co-order.component';

describe('BoqVoCoOrderComponent', () => {
  let component: BoqVoCoOrderComponent;
  let fixture: ComponentFixture<BoqVoCoOrderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BoqVoCoOrderComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(BoqVoCoOrderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
