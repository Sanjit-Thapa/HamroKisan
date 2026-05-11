import {
  IsArray,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ListingStatus } from '@prisma/client';
export class CreateListingDto {
  @IsUUID()
  @IsNotEmpty()
  productId: string;

  @IsNumber()
  @Min(0)
  @Type(() => Number) //converts the http string wrritten 80 to the numric 80 before the validation 
  price: number;

  @IsNumber()
  @Min(0)
  @Type(() => Number)
  quantity: number;

  @IsString()
  @IsNotEmpty()
  unit: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  images?: string[];

  @IsDateString()
  @IsOptional()
  availableFrom?: string;

  @IsDateString()
  @IsOptional()
  availableUntil?: string;

  @IsEnum(ListingStatus)
  @IsOptional()
  status?: ListingStatus;

  //   "productId":"bfa4ec8e-480b-46a5-9cad-af2797c07266",
  // "price":"150",
  // "quantity":"1",
  // "unit":"Kilo",
  // "availableFrom":"2026-03-23",
  // "availableUntil":"2026-03-31"
  
}
