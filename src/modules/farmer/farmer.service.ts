import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { CreateFarmerProfileDto } from './farmerdto/farmerProfile.dto';
import { PrismaService } from '../../prisma/prisma.service';
import { AdminService } from '../admin/admin.service';

@Injectable()
export class FarmerService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly adminService: AdminService,
  ) {}

  async getFarmerProfile(userId: string) {
      const profile = await this.prisma.farmerProfile.findUnique({
        where: { userId },
      });
      if (!profile) throw new NotFoundException('Farmer profile not found');
      return profile;
  }
    
  async submitProfile(farmerProfileData: CreateFarmerProfileDto, userId: string) {  // ← string not number
    console.log(userId, "userId in submit profile service"); // Log the user ID to the console for debugging purposes
    const existingProfile = await this.prisma.farmerProfile.findUnique({
      where: { userId: userId },
    });

    if (existingProfile) {
      throw new BadRequestException('Farmer profile already exists');
    }

    const farmerProfile = await this.prisma.farmerProfile.create({
      data: {
        userId,
        bio: farmerProfileData.bio,
        farmName: farmerProfileData.farmName,
        profilePicture: farmerProfileData?.profilePicture || null,
        identityDocument: farmerProfileData?.identityDocument || null,
        location: farmerProfileData.location,
        contactNumber: farmerProfileData.contactNumber,
        cropsGrown: farmerProfileData.cropsGrown,
        isSubmitted: true,
      },
    });

    if (!farmerProfile) {
      throw new BadRequestException('Failed to submit farmer profile');
    }

    this.adminService.notifyAdminOfNewProfileSubmission(userId);

    return {
      ...farmerProfile,
      message: 'Farmer profile submitted successfully! Admin will review your profile and get back to you soon.',
    };
  }
}