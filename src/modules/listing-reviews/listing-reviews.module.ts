import { Module } from '@nestjs/common';
import { ListingReviewsController } from './listing-reviews.controller';
import { ListingReviewsService } from './listing-reviews.service';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [ListingReviewsController],
  providers: [ListingReviewsService]
})
export class ListingReviewsModule {}
