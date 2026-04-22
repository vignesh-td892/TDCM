import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LocalizationFileUploadComponent } from './localization-file-upload.component';

describe('LocalizationFileUploadComponent', () => {
  let component: LocalizationFileUploadComponent;
  let fixture: ComponentFixture<LocalizationFileUploadComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LocalizationFileUploadComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(LocalizationFileUploadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
