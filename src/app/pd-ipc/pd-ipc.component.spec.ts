import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PdIpcComponent } from './pd-ipc.component';

describe('PdIpcComponent', () => {
  let component: PdIpcComponent;
  let fixture: ComponentFixture<PdIpcComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PdIpcComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PdIpcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
