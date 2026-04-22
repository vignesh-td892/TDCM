import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PdQaqcOverviewComponent } from './pd-qaqc-overview.component';

describe('PdQaqcOverviewComponent', () => {
  let component: PdQaqcOverviewComponent;
  let fixture: ComponentFixture<PdQaqcOverviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PdQaqcOverviewComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PdQaqcOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
