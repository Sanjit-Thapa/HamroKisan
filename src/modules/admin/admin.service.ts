import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { MailerService } from '@nestjs-modules/mailer';
import { FarmerProfileStatus } from '@prisma/client';
import { VerifyDocumentDto } from './dto/verify-document.dto';
import e from 'express';
import { ReviewExpertProfileDto } from './dto/review-expert.dto';

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly mailService: MailerService,
  ) {}

  async approveFarmer(id: string) {
    // id here is userId — find profile by userId
    const farmerProfile = await this.prisma.farmerProfile.findUnique({
      where: { id: id },
      include: { user: true },
    });

    if (!farmerProfile) throw new NotFoundException('Farmer profile not found');

    if(farmerProfile.status === FarmerProfileStatus.APPROVED){
      throw new BadRequestException('Farmer profile is already approved');
    }

    // Update profile status to APPROVED
    await this.prisma.farmerProfile.update({
      where: { id: id },
      data: { status: FarmerProfileStatus.APPROVED },
    });

    // Notify farmer
    await this.mailService.sendMail({
      to: farmerProfile.user.email,
      subject: 'Your HamroKisan account has been approved! 🌱',
      template: 'farmer-approved',
      context: {
        farmerName: farmerProfile.user.name,
        loginUrl: `${this.configService.get<string>('APP_URL')}/auth/login`,
      },
    }).catch(err => console.error('Approval email failed:', err));

    return { message: `${farmerProfile.user.name} has been approved successfully` };
  }

  async rejectFarmer(id: string, reason: string) {
    const farmerProfile = await this.prisma.farmerProfile.findUnique({
      where: { id: id },
      include: { user: true },
    });
    if (!farmerProfile) throw new NotFoundException('Farmer profile not found');

    if (farmerProfile.status === FarmerProfileStatus.REJECTED) {
      throw new BadRequestException('Farmer profile is already rejected');
    }
    // Update status to REJECTED and save reason
    await this.prisma.farmerProfile.update({
      where: { id: id },
      data: {
        status: FarmerProfileStatus.REJECTED,
        rejectionReason: reason,
        isSubmitted: false, // allow resubmission
      },
    });

    // Notify farmer
    await this.mailService.sendMail({
      to: farmerProfile.user.email,
      subject: 'Your HamroKisan profile needs attention',
      template: 'farmer-reject',
      context: {
        farmerName: farmerProfile.user.name,
        rejectionReason: reason,
        resubmitUrl: `${this.configService.get<string>('APP_URL')}/auth/login`,
        supportEmail: this.configService.get<string>('ADMIN_EMAIL'),
      },
    }).catch(err => console.error('Rejection email failed:', err));

    return { message: `${farmerProfile.user.name} has been rejected` };
  }

  async notifyAdminOfNewProfileSubmission(userId: string) {
    const farmer = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { farmerProfile: true },
    });

    const adminEmail = this.configService.get<string>('ADMIN_EMAIL');

    await this.mailService.sendMail({
      to: adminEmail,
      subject: '🌱 New Farmer Profile Submitted - HamroKisan',
      template: 'admin-notification',
      context: {
        farmerName: farmer?.name,
        farmerEmail: farmer?.email,
        location: farmer?.farmerProfile?.location,
        cropsGrown: farmer?.farmerProfile?.cropsGrown,
        contactNumber: farmer?.farmerProfile?.contactNumber,
      },
    }).catch(err => console.error('Admin notification failed:', err));
  }

  //Approval or rejection of the expert pending profiles

  async getAllExpertProfiles(status?: string) {
    const whereClause: any = {};// start with empty where clause

    if (status) {
      whereClause.status = status;// filter by status if provided (PENDING, APPROVED, REJECTED)
    } // 

    const expertProfiles = await this.prisma.expertProfile.findMany({
      where: whereClause,
      include: { user: true },
    });
    return expertProfiles;
  }

  async getExpertProfile(expertProfileId:string){


    const profile = await this.prisma.expertProfile.findUnique({
      where: { id: expertProfileId },
      include: { user: true, documents: true },
    });

    if(!profile){
      throw new NotFoundException('Expert Profile Not Found');
    }

    return profile;
  }

 async verifyDocument(documentId: string, dto: VerifyDocumentDto) {

  // 1. Find document with expert and user
  const document = await this.prisma.expertDocument.findUnique({
    where: { id: documentId },
    include: {
      expert: {
        include: { user: true },
      },
    },
  });
  if (!document) throw new NotFoundException('Document not found');

  // 2. Block if already verified
  if (document.status === 'VERIFIED') {
    throw new BadRequestException('Document is already verified');
  }

  // 3. Block PENDING — admin can only set VERIFIED or REJECTED
  if (dto.status === 'PENDING') {
    throw new BadRequestException(
      'Invalid status. Choose VERIFIED or REJECTED',
    );
  }

  // 4. Rejection reason required when rejecting
  if (dto.status === 'REJECTED' && !dto.rejectionReason) {
    throw new BadRequestException(
      'Please provide a rejection reason',
    );
  }

  // 5. Update document status
  await this.prisma.expertDocument.update({
    where: { id: documentId },
    data: {
      status: dto.status,
      rejectionReason: dto.rejectionReason ?? null,
    },
  });

  // 6. If rejected — notify expert
  if (dto.status === 'REJECTED') {
    this.mailService.sendMail({
      to: document.expert.user.email,
      subject: 'Your document needs attention — HamroKisan',
      template: 'expert-document-rejected',
      context: {
        expertName: document.expert.user.name,
        documentName: document.name,
        documentType: document.type,
        rejectionReason: dto.rejectionReason,
        dashboardUrl: `${this.configService.get<string>('APP_URL')}/dashboard`,
      },
    }).catch(err => console.error('Document rejection email failed:', err));
  }

  return {
    message: `Document has been ${dto.status.toLowerCase()} successfully`,
  };
}

//reviewing the expert profile to reject or approve it 
  async reviewExpertProfile(expertProfileId: string, dto: ReviewExpertProfileDto) {

  // 1. Find profile with documents and user
  const profile = await this.getExpertProfile(expertProfileId);

  // 2. Block if already approved
  if (profile.status === 'APPROVED') {
    throw new BadRequestException('Profile is already approved');
  }

  // 3. Only APPROVED or REJECTED allowed
  if (dto.status !== 'APPROVED' && dto.status !== 'REJECTED') {
    throw new BadRequestException(
      'Invalid status. Choose APPROVED or REJECTED',
    );
  }

  // 4. Rejection reason required when rejecting
  if (dto.status === 'REJECTED' && !dto.rejectionReason) {
    throw new BadRequestException(
      'Please provide a rejection reason',
    );
  }

  // 5. If approving — check each required doc type is verified
  if (dto.status === 'APPROVED') {
    const hasVerifiedDegreeOrCert = profile.documents.some(
      d =>
        (d.type === 'DEGREE' || d.type === 'CERTIFICATION') &&
        d.status === 'VERIFIED',
    );

    const hasVerifiedIdentity = profile.documents.some(
      d => d.type === 'IDENTITY' && d.status === 'VERIFIED',
    );

    if (!hasVerifiedDegreeOrCert) {
      throw new BadRequestException(
        'Cannot approve. Expert needs a verified DEGREE or CERTIFICATION',
      );
    }
    if (!hasVerifiedIdentity) {
      throw new BadRequestException(
        'Cannot approve. Expert needs a verified IDENTITY document',
      );
    }
  }

  // 6. Update profile status
  await this.prisma.expertProfile.update({
    where: { id: expertProfileId },
    data: {
      status: dto.status,
      rejectionReason: dto.rejectionReason ?? null,
    },
  });

  // 7. Send email — fire and forget
  if (dto.status === 'APPROVED') {
    this.mailService.sendMail({
      to: profile.user.email,
      subject: 'Your expert profile has been approved — HamroKisan 🌱',
      template: 'expert-profile-approved',
      context: {
        expertName: profile.user.name,
        dashboardUrl: `${this.configService.get<string>('APP_URL')}/dashboard`,
      },
    }).catch(err => console.error('Approval email failed:', err));
  }

  if (dto.status === 'REJECTED') {
    this.mailService.sendMail({
      to: profile.user.email,
      subject: 'Your expert profile needs attention — HamroKisan',
      template: 'expert-profile-rejected',
      context: {
        expertName: profile.user.name,
        rejectionReason: dto.rejectionReason,
        resubmitUrl: `${this.configService.get<string>('APP_URL')}/dashboard`,
      },
    }).catch(err => console.error('Rejection email failed:', err));
  }

  return {
    message: `Expert profile has been ${dto.status.toLowerCase()} successfully`,
  };
}
}