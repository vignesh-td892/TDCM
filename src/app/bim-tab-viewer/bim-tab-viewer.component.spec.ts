import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BimTabViewerComponent } from './bim-tab-viewer.component';

describe('BimTabViewerComponent', () => {
  let component: BimTabViewerComponent;
  let fixture: ComponentFixture<BimTabViewerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BimTabViewerComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(BimTabViewerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
