import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QsMirCaluculationComponent } from './qs-mir-caluculation.component';

describe('QsMirCaluculationComponent', () => {
  let component: QsMirCaluculationComponent;
  let fixture: ComponentFixture<QsMirCaluculationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QsMirCaluculationComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(QsMirCaluculationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
