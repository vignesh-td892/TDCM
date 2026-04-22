import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MirComponent } from './mir.component';

describe('MirComponent', () => {
  let component: MirComponent;
  let fixture: ComponentFixture<MirComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MirComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MirComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
