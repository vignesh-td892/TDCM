import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IpcGenerationComponent } from './ipc-generation.component';

describe('IpcGenerationComponent', () => {
  let component: IpcGenerationComponent;
  let fixture: ComponentFixture<IpcGenerationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IpcGenerationComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(IpcGenerationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
