import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ListingReviewsService } from './listing-reviews.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateReviewDto } from './dto/create-review.dto';

@Controller('listings/:listingId/reviews')
export class ListingReviewsController {
  constructor(private readonly listingReviewsService: ListingReviewsService) {}

  // Public — anyone can see reviews
  @Get()
  getListingReviews(@Param('listingId') listingId: string) {
    return this.listingReviewsService.getListingReviews(listingId);
  }

  // Any logged in user — create a review
  @Post()
  @UseGuards(JwtAuthGuard)
  createReview(
    @Param('listingId') listingId: string,
    @Req() req,
    @Body() dto: CreateReviewDto,
  ) {
    return this.listingReviewsService.createReview(req.user.id, listingId, dto);
  }

  // Owner — update own review
  @Patch(':reviewId')
  @UseGuards(JwtAuthGuard)
  updateReview(
    @Param('reviewId') reviewId: string,
    @Req() req,
    @Body() dto: CreateReviewDto,
  ) {
    return this.listingReviewsService.updateReview(req.user.id, reviewId, dto);
  }

  // Owner — delete own review
  @Delete(':reviewId')
  @UseGuards(JwtAuthGuard)
  deleteReview(
    @Param('reviewId') reviewId: string,
    @Req() req,
  ) {
    return this.listingReviewsService.deleteReview(req.user.id, reviewId);
  }
}