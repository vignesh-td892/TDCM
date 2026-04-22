import { TestBed } from '@angular/core/testing';

import { MenumapService } from './menumap.service';

describe('MenumapService', () => {
  let service: MenumapService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MenumapService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
