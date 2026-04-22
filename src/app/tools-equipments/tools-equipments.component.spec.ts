import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ToolsEquipmentsComponent } from './tools-equipments.component';

describe('ToolsEquipmentsComponent', () => {
  let component: ToolsEquipmentsComponent;
  let fixture: ComponentFixture<ToolsEquipmentsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ToolsEquipmentsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ToolsEquipmentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
