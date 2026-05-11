import { Test, TestingModule } from '@nestjs/testing';
import { FarmerListingsService } from './product-listings.service';

describe('ProductListingsService', () => {
  let service: FarmerListingsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FarmerListingsService],
    }).compile();

    service = module.get<FarmerListingsService>(FarmerListingsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
