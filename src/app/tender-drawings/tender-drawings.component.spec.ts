import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TenderDrawingsComponent } from './tender-drawings.component';

describe('TenderDrawingsComponent', () => {
  let component: TenderDrawingsComponent;
  let fixture: ComponentFixture<TenderDrawingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TenderDrawingsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(TenderDrawingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
