import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabRequiredFieldsComponent } from './tab-required-fields.component';

describe('TabRequiredFieldsComponent', () => {
  let component: TabRequiredFieldsComponent;
  let fixture: ComponentFixture<TabRequiredFieldsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TabRequiredFieldsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(TabRequiredFieldsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
