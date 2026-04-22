import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GeneralSpecDocComponent } from './general-spec-doc.component';

describe('GeneralSpecDocComponent', () => {
  let component: GeneralSpecDocComponent;
  let fixture: ComponentFixture<GeneralSpecDocComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GeneralSpecDocComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(GeneralSpecDocComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
