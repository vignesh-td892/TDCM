import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IpaGenerationComponent } from './ipa-generation.component';

describe('IpaGenerationComponent', () => {
  let component: IpaGenerationComponent;
  let fixture: ComponentFixture<IpaGenerationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IpaGenerationComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(IpaGenerationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
