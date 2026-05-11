import { Test, TestingModule } from '@nestjs/testing';
import { ExpertProfileService } from './expert-profile.service';

describe('ExpertProfileService', () => {
  let service: ExpertProfileService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ExpertProfileService],
    }).compile();

    service = module.get<ExpertProfileService>(ExpertProfileService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
