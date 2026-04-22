import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WccInvoiceComponent } from './wcc-invoice.component';

describe('WccInvoiceComponent', () => {
  let component: WccInvoiceComponent;
  let fixture: ComponentFixture<WccInvoiceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WccInvoiceComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(WccInvoiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
