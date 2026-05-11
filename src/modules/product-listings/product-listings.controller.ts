import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { FarmerListingsService } from './product-listings.service';
import { CreateListingDto } from './dto/product-listings.dto';
import { UpdateListingDto } from './dto/update-listings.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { IsApprovedGuard } from '../auth/guards/is-approved.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';

@Controller('listings')
export class FarmerListingsController {
  constructor(private readonly farmerListingsService: FarmerListingsService) {}

  // Public — browse all active listings
  @Get()
  getAllListings(
    @Query('productId') productId?: string,
    @Query('categoryId') categoryId?: string,
  ) {
    return this.farmerListingsService.getAllListings(productId, categoryId);
  }

  // Farmer — view own listings (must be before :id route)
  @Get('my/listings')
  @UseGuards(JwtAuthGuard, IsApprovedGuard, RolesGuard)
  @Roles(Role.Farmer)
  getMyListings(@Req() req) {
    return this.farmerListingsService.getMyListings(req.user.id);
  }

  // Public — view a single listing (after specific routes)
  @Get(':id')
  getOneListing(@Param('id') id: string) {
    return this.farmerListingsService.getOneListing(id);
  }

  // Farmer — create a listing
  @Post()
  @UseGuards(JwtAuthGuard, IsApprovedGuard, RolesGuard)
  @Roles(Role.Farmer)
  createListing(@Req() req, @Body() dto: CreateListingDto) {
    return this.farmerListingsService.createListing(req.user.id, dto);
  }

  // Farmer — update own listing
  @Patch(':id')
  @UseGuards(JwtAuthGuard, IsApprovedGuard, RolesGuard)
  @Roles(Role.Farmer)
  updateListing(
    @Param('id') id: string,
    @Req() req,
    @Body() dto: UpdateListingDto,
  ) {
    return this.farmerListingsService.updateListing(req.user.id, id, dto);
  }

  // Farmer — delete own listing
  @Delete(':id')
  @UseGuards(JwtAuthGuard, IsApprovedGuard, RolesGuard)
  @Roles(Role.Farmer)
  deleteListing(@Param('id') id: string, @Req() req) {
    return this.farmerListingsService.deleteListing(req.user.id, id);
  }
}