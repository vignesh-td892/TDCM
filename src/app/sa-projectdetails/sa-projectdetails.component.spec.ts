import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SaProjectdetailsComponent } from './sa-projectdetails.component';

describe('SaProjectdetailsComponent', () => {
  let component: SaProjectdetailsComponent;
  let fixture: ComponentFixture<SaProjectdetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SaProjectdetailsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SaProjectdetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
