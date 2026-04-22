import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IpaIpcSummaryComponent } from './ipa-ipc-summary.component';

describe('IpaIpcSummaryComponent', () => {
  let component: IpaIpcSummaryComponent;
  let fixture: ComponentFixture<IpaIpcSummaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IpaIpcSummaryComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(IpaIpcSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
