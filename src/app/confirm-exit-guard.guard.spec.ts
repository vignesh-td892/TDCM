import { TestBed } from '@angular/core/testing';
import { CanActivateFn } from '@angular/router';

import { confirmExitGuardGuard } from './confirm-exit-guard.guard';

describe('confirmExitGuardGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) => 
      TestBed.runInInjectionContext(() => confirmExitGuardGuard(...guardParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });
});
