import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MirQuantificationComponent } from './mir-quantification.component';

describe('MirQuantificationComponent', () => {
  let component: MirQuantificationComponent;
  let fixture: ComponentFixture<MirQuantificationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MirQuantificationComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MirQuantificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
