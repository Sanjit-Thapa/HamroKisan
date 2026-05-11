import { IsString, IsOptional, IsNotEmpty } from 'class-validator';

export class CreateFarmerProfileDto {
  @IsOptional()
  @IsString()
  bio?: string;

  @IsOptional()
  @IsString()
  farmName?: string;

  @IsNotEmpty({ message: 'Location is required' })
  @IsString()
  location: string;

  @IsNotEmpty({ message: 'Contact number is required' })
  @IsString()
  contactNumber: string;

  @IsNotEmpty({ message: 'Crops grown is required' })
  @IsString()
  cropsGrown: string;

  @IsOptional()
  @IsString()
  identityDocument?: string; // Cloudinary URL - optional until Cloudinary setup

  @IsOptional()
  @IsString()
  profilePicture?: string; // Cloudinary URL - optional until Cloudinary setup
}

