import { TestBed } from '@angular/core/testing';

import { MirService } from './mir.service';

describe('MirService', () => {
  let service: MirService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MirService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
