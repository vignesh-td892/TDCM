import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MirGrnComponent } from './mir-grn.component';

describe('MirGrnComponent', () => {
  let component: MirGrnComponent;
  let fixture: ComponentFixture<MirGrnComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MirGrnComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MirGrnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
