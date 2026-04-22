import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EquipmentoverviewComponent } from './equipmentoverview.component';

describe('EquipmentoverviewComponent', () => {
  let component: EquipmentoverviewComponent;
  let fixture: ComponentFixture<EquipmentoverviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EquipmentoverviewComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(EquipmentoverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
