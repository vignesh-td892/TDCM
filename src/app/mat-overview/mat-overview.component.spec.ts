import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MatOverviewComponent } from './mat-overview.component';

describe('MatOverviewComponent', () => {
  let component: MatOverviewComponent;
  let fixture: ComponentFixture<MatOverviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MatOverviewComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MatOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
