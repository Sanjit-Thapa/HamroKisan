import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ProductRequestsService } from './product-request.service';
import { CreateProductRequestDto } from './dto/product-request.dto';
import { ReviewProductRequestDto } from './dto/review-product-request.dto';
import { Role } from '@prisma/client';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';


@Controller('product-requests')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProductRequestsController {
  constructor(private readonly productRequestsService: ProductRequestsService) {}

  // Farmer — submit a new product request
  @Post()
  @Roles(Role.Farmer)
  createRequest(@Req() req, @Body() dto: CreateProductRequestDto) {
    return this.productRequestsService.createRequest(req.user.id, dto);
  }

  // Farmer — view own requests
  @Get('my')
  @Roles(Role.Farmer)
  getMyRequests(@Req() req) {
    return this.productRequestsService.getMyRequests(req.user.id);
  }

  // Admin — view all requests with optional status filter
  @Get()
  @Roles(Role.Admin)
  getAllRequests(@Query('status') status?: string) {
    return this.productRequestsService.getAllRequests(status);
  }

  // Admin — approve or reject a request
  @Patch(':id/review')
  @Roles(Role.Admin)
  reviewRequest(
    @Param('id') id: string,
    @Body() dto: ReviewProductRequestDto,
  ) {
    return this.productRequestsService.reviewRequest(id, dto);
  }
}
//product-requests/1815170a-ad48-4c1e-9287-24ced940456a/review