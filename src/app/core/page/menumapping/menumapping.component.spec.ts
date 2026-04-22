import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MenumappingComponent } from './menumapping.component';

describe('MenumappingComponent', () => {
  let component: MenumappingComponent;
  let fixture: ComponentFixture<MenumappingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MenumappingComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MenumappingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
