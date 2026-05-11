import { Test, TestingModule } from '@nestjs/testing';
import { ExpertProfileController } from './expert-profile.controller';

describe('ExpertProfileController', () => {
  let controller: ExpertProfileController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ExpertProfileController],
    }).compile();

    controller = module.get<ExpertProfileController>(ExpertProfileController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
