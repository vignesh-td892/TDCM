import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IpaSummaryComponent } from './ipa-summary.component';

describe('IpaSummaryComponent', () => {
  let component: IpaSummaryComponent;
  let fixture: ComponentFixture<IpaSummaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IpaSummaryComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(IpaSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
