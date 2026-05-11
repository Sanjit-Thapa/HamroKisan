import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateExpertProfileDto {
  @IsString()
  @IsNotEmpty({message:'Bio is required'})
  bio: string;

  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty({message:'At least one specialization is required'})
  specialization: string[];


  @IsNumber()
  @Min(0)
  @Type(() => Number)
  experienceYears: number;

  @IsNumber()
  @Min(0)
  @Type(() => Number)
  consultationFee: number;

  @IsString()
  @IsOptional()
  availableFrom?: string;

  @IsString()
  @IsOptional()
  availableTo?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  availableDays?: string[];

  @IsString()
  @IsNotEmpty()
  contactNumber: string;

  @IsString()
  @IsOptional()
  profilePicture?: string;
}