import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WccIpcComponent } from './wcc-ipc.component';

describe('WccIpcComponent', () => {
  let component: WccIpcComponent;
  let fixture: ComponentFixture<WccIpcComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WccIpcComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(WccIpcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
