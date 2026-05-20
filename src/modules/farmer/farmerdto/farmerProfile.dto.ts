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

// admin/users/93aaf681-6e19-49ab-85f0-b808768112cc/reject
  // "location":"kathmandu",
  // "contactNumber":"9876543210",
  // "cropsGrown":"Maize rice"