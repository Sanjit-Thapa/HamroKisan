import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ExpertDocumentStatus } from '@prisma/client';

export class VerifyDocumentDto {
  
  @IsEnum(ExpertDocumentStatus)
  @IsNotEmpty()
  status: ExpertDocumentStatus;

  @IsString()
  @IsOptional()
  rejectionReason?: string;
}
// "bio":"san",
//   "specialization":["hawkeyedview01@gmail.com"],
//   "experienceYears":"sad",
//   "consultationFee":"Expert",
//   "contactNumber":"9876543210"