import { TestBed } from '@angular/core/testing';

import { Professionals } from './professionals';

describe('Professionals', () => {
  let service: Professionals;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Professionals);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
