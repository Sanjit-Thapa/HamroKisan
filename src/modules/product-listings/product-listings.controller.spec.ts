import { Test, TestingModule } from '@nestjs/testing';
import { FarmerListingsController } from './product-listings.controller';

describe('ProductListingsController', () => {
  let controller: FarmerListingsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FarmerListingsController],
    }).compile();

    controller = module.get<FarmerListingsController>(FarmerListingsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
