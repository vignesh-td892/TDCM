import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EdmsComponent } from './edms.component';

describe('EdmsComponent', () => {
  let component: EdmsComponent;
  let fixture: ComponentFixture<EdmsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EdmsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(EdmsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
