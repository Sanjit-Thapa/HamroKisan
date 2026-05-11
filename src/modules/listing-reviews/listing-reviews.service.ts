import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateReviewDto } from '../listing-reviews/dto/create-review.dto';
@Injectable()
export class ListingReviewsService {
      constructor(
        private readonly prisma: PrismaService,
      ) {}

    async createReview(userId:string,listingId:string,dto:CreateReviewDto){

        //1.if the listingId exists and is active
        const listing =  await this.prisma.farmerListing.findUnique(
        {   where:{id:listingId},
            include:{farmer:true}
        })


        if(!listing) throw new NotFoundException("Listing Not Found")
            
        if(listing.status !== "ACTIVE") throw new BadRequestException("You Can Only Review the Active Listing");


        if(listing.farmer.id === userId) throw new ForbiddenException("You Can't Review Your Own Request");

        //Not allowing the same user to review for the same listing
        const existingReview = await this.prisma.listingReview.findFirst({
            where: {
                listingId,
                reviewerId: userId,
            },
        });

        if(existingReview) throw new ForbiddenException("You Can't Review The Same Listing")

          return this.prisma.listingReview.create({
            data: {
                listingId,
                reviewerId: userId,
                rating: dto.rating,
                comment: dto.comment,
            },
            include: {
                reviewer: {
                select: { id: true, name: true },
                },
            },
    });

    }

    async updateReview(userId: string, reviewId: string, dto: CreateReviewDto) {

    // 1. Find the review
    const review = await this.prisma.listingReview.findUnique({
      where: { id: reviewId },
    });
    if (!review) throw new NotFoundException('Review not found');

    // 2. Make sure this review belongs to this user
    if (review.reviewerId !== userId) {
      throw new ForbiddenException('You can only update your own reviews');
    }

    return this.prisma.listingReview.update({
      where: { id: reviewId },
      data: {
        rating: dto.rating,
        comment: dto.comment,
      },
      include: {
        reviewer: {
          select: { id: true, name: true },
        },
      },
    });
  }

  async deleteReview(userId:string,reviewId:string){

    const existing = await this.prisma.listingReview.findUnique({
        where:{id:reviewId}
    }) 

    if(!existing) throw new NotFoundException("Review is not found!")

    if(existing.reviewerId !== userId) throw new ForbiddenException("You Can Only Delete Your Own Reviews");

    return this.prisma.listingReview.delete(
        {
            where:{id:reviewId}
        }
    )
    
}

   async getListingReviews(listingId: string) {

    // 1. Check listing exists
    const listing = await this.prisma.farmerListing.findUnique({
      where: { id: listingId },
    });
    if (!listing) throw new NotFoundException('Listing not found');

    const reviews = await this.prisma.listingReview.findMany({
      where: { listingId },
      include: {
        reviewer: {
          select: { id: true, name: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // 3. Calculate average rating
    const averageRating = reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

    return {
      totalReviews: reviews.length,
      averageRating: Math.round(averageRating * 10) / 10, // round to 1 decimal e.g 4.3
      reviews,
    };
  }

}
