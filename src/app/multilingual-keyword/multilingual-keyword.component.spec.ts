import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultilingualKeywordComponent } from './multilingual-keyword.component';

describe('MultilingualKeywordComponent', () => {
  let component: MultilingualKeywordComponent;
  let fixture: ComponentFixture<MultilingualKeywordComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MultilingualKeywordComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MultilingualKeywordComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
