import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { ExpertDocumentType } from '@prisma/client';

export class UploadDocumentDto {
  @IsEnum(ExpertDocumentType)
  @IsNotEmpty()
  type: ExpertDocumentType;

  @IsString()
  @IsNotEmpty({message:'Document name is required'})
  name: string;

  @IsString()
  @IsNotEmpty({message:'File URL is required'})
  fileUrl: string;
}