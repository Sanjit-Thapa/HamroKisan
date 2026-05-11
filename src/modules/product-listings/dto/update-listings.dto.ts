import { IsEnum, IsOptional } from 'class-validator';
import { OmitType, PartialType } from '@nestjs/mapped-types';
import { CreateListingDto } from './product-listings.dto';
import { ListingStatus } from '@prisma/client';

export class UpdateListingDto extends PartialType(
  OmitType(CreateListingDto, ['productId'] as const),  // ← remove productId entirely
) {
  @IsEnum(ListingStatus)
  @IsOptional()
  status?: ListingStatus;
}