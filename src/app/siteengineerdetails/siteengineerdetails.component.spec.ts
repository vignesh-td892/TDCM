import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SiteengineerdetailsComponent } from './siteengineerdetails.component';

describe('SiteengineerdetailsComponent', () => {
  let component: SiteengineerdetailsComponent;
  let fixture: ComponentFixture<SiteengineerdetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SiteengineerdetailsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SiteengineerdetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
