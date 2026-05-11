import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { ExpertProfileStatus } from '@prisma/client';

export class ReviewExpertProfileDto {
  @IsEnum(ExpertProfileStatus)
  @IsNotEmpty()
  status: ExpertProfileStatus;

  @IsString()
  @IsOptional()
  rejectionReason?: string;
}

///admin/expert-profiles/5af6c5c8-caba-4e25-81b7-59979825fb7d/review