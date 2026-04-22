import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TenderBoqComponent } from './tender-boq.component';

describe('TenderBoqComponent', () => {
  let component: TenderBoqComponent;
  let fixture: ComponentFixture<TenderBoqComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TenderBoqComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(TenderBoqComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
