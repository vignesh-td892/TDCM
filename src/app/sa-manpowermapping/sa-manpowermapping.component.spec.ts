import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SaManpowermappingComponent } from './sa-manpowermapping.component';

describe('SaManpowermappingComponent', () => {
  let component: SaManpowermappingComponent;
  let fixture: ComponentFixture<SaManpowermappingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SaManpowermappingComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SaManpowermappingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
