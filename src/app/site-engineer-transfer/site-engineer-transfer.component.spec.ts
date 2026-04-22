import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SiteEngineerTransferComponent } from './site-engineer-transfer.component';

describe('SiteEngineerTransferComponent', () => {
  let component: SiteEngineerTransferComponent;
  let fixture: ComponentFixture<SiteEngineerTransferComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SiteEngineerTransferComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SiteEngineerTransferComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
