import { TestBed } from '@angular/core/testing';

import { FirService } from './fir.service';

describe('FirService', () => {
  let service: FirService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FirService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
