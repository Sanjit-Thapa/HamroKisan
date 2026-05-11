import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateListingDto } from './dto/product-listings.dto';
import { UpdateListingDto } from './dto/update-listings.dto';

@Injectable()
export class FarmerListingsService {
  constructor(private readonly prisma: PrismaService) {}

  private async getFarmerProfile(userId: string) {
    const profile = await this.prisma.farmerProfile.findUnique({
      where: { userId },
    });
   if(!profile) throw new ForbiddenException('No farmer profile found for this user');
   
    if (!profile.isSubmitted) throw new ForbiddenException('Farmer profile not submited yet.please submit your profile first to create listings');

    return profile;
  }
  async createListing(userId: string, dto: CreateListingDto) {

    // 1. Get farmer profile from userId
    const farmerProfile = await this.getFarmerProfile(userId);

    // 2. Check product exists in catalog
    const product = await this.prisma.product.findUnique({
      where: { id: dto.productId },
    });
    if (!product) throw new NotFoundException('Product not found in catalog');

    // 3. Check this farmer has not already listed this product
    const existingListing = await this.prisma.farmerListing.findFirst({
      where: {
        productId: dto.productId,
        farmerId: farmerProfile.id,
      },
    });
    if (existingListing) {
      throw new BadRequestException(
        `You already have a listing for "${product.name}". Update or delete your existing listing instead.`,
      );
    }

    // 4. Create the listing — status starts as DRAFT automatically
    return this.prisma.farmerListing.create({
      data: {
        farmerId: farmerProfile.id,
        productId: dto.productId,
        price: dto.price,
        quantity: dto.quantity,
        unit: dto.unit,
        images: dto.images ?? [],
        status: dto.status ?? 'DRAFT', 
        availableFrom: dto.availableFrom ? new Date(dto.availableFrom) : null,
        availableUntil: dto.availableUntil ? new Date(dto.availableUntil) : null,
      },
      include: {
        product: {
          include: { category: true },
        },
      },
    });
  }

  //updation of the products 

  async updateListing(userId:string,listingId:string,dto:UpdateListingDto){

    const farmerProfile = await this.getFarmerProfile(userId);

       const listing = await this.prisma.farmerListing.findUnique({
      where: { id: listingId },
    });
     if (!listing) throw new NotFoundException('Listing not found');

    if (listing.farmerId !== farmerProfile.id) {
      throw new ForbiddenException('You can only update your own listings');
    }

     return this.prisma.farmerListing.update({
      where: { id: listingId },
      data: {
        ...dto,
        availableFrom: dto.availableFrom ? new Date(dto.availableFrom) : undefined,
        availableUntil: dto.availableUntil ? new Date(dto.availableUntil) : undefined,
      },
      include: {
        product: { include: { category: true } },
      },
    });
  }
  
  // 
  //   "bio":"hawkeyedview01@gmail.com",
  // "farmName":"Pa55wOrd",
  // "location":"KTM",
  // "cropsGrown":"Rice Millet Maize",
  // "contactNumber":"9876543210"
   // ── Farmer deletes their own listing ──────────────────────
  async deleteListing(userId: string, listingId: string) {
    const farmerProfile = await this.getFarmerProfile(userId);

    const listing = await this.prisma.farmerListing.findUnique({
      where: { id: listingId },
    });
    if (!listing) throw new NotFoundException('Listing not found');

    if (listing.farmerId !== farmerProfile.id) {
      throw new ForbiddenException('You can only delete your own listings');
    }

    return this.prisma.farmerListing.delete({ where: { id: listingId } });
  }

   // ── Farmer views their own listings ───────────────────────
  async getMyListings(userId: string) {
    const farmerProfile = await this.getFarmerProfile(userId);
    return this.prisma.farmerListing.findMany({
      where: { farmerId: farmerProfile.id },
      include: {
        product: { include: { category: true } },
        reviews: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

   // ── Public — browse all active listings ───────────────────
  async getAllListings(productId?: string, categoryId?: string) {
    return this.prisma.farmerListing.findMany({
      where: {
        status: 'ACTIVE',
        ...(productId ? { productId } : {}),
        ...(categoryId ? { product: { categoryId } } : {}),
      },
      include: {
        product: { include: { category: true } },
        farmer: {
          select: {
            farmName: true,
            location: true,
            contactNumber: true,
          },
        },
        reviews: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

    // ── Public — view a single listing ────────────────────────
  async getOneListing(listingId: string) {
    const listing = await this.prisma.farmerListing.findUnique({
      where: { id: listingId },
      include: {
        product: { include: { category: true } },
        farmer: {
          select: {
            farmName: true,
            location: true,
            contactNumber: true,
          },
        },
        reviews: {
          include: {
            reviewer: {
              select: { id: true, name: true },
            },
          },
        },
      },
    });
    if (!listing) throw new NotFoundException('Listing not found');
    return listing;
  }
}