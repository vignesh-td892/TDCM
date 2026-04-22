import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BoqIpcComponent } from './boq-ipc.component';

describe('BoqIpcComponent', () => {
  let component: BoqIpcComponent;
  let fixture: ComponentFixture<BoqIpcComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BoqIpcComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(BoqIpcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
