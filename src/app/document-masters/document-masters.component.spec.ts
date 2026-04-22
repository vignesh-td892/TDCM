import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DocumentMastersComponent } from './document-masters.component';

describe('DocumentMastersComponent', () => {
  let component: DocumentMastersComponent;
  let fixture: ComponentFixture<DocumentMastersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DocumentMastersComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DocumentMastersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
