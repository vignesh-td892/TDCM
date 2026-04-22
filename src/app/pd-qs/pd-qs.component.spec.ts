import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PdQsComponent } from './pd-qs.component';

describe('PdQsComponent', () => {
  let component: PdQsComponent;
  let fixture: ComponentFixture<PdQsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PdQsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PdQsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
