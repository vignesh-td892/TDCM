import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PdSeOverviewComponent } from './pd-se-overview.component';

describe('PdSeOverviewComponent', () => {
  let component: PdSeOverviewComponent;
  let fixture: ComponentFixture<PdSeOverviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PdSeOverviewComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PdSeOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
