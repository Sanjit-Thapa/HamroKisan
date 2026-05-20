import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { MailerService } from '@nestjs-modules/mailer';
import { CreateExpertProfileDto } from './dto/submit-expert-profile.dto';
import { UploadDocumentDto } from './dto/upload-document.dto';
import { ExpertProfileStatus } from '@prisma/client';

@Injectable()
export class ExpertProfileService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly mailer: MailerService,
  ) {}

  async getProfile(userId: string) {
    const profile = await this.prisma.expertProfile.findUnique({
      where: { userId },
      include: { documents: true },  // include documents too
    });
    if (!profile) throw new NotFoundException('Expert profile not found please submit your profile first and upload required documents');
    return profile;
  }

  async submitProfile(profileData: CreateExpertProfileDto, userId: string) {

    // 1. Check profile does not already exist
    const existingProfile = await this.prisma.expertProfile.findUnique({
      where: { userId },
    });
    if (existingProfile) {
      throw new BadRequestException('Expert profile already exists');
    }

    // 2. Get user for email notification later
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    // 3. Create the profile — status starts as PENDING automatically
    const profile = await this.prisma.expertProfile.create({
      data: {
        userId,
        bio: profileData.bio,
        specialization: profileData.specialization,
        experienceYears: profileData.experienceYears,
        consultationFee: profileData.consultationFee,
        availableFrom: profileData.availableFrom,
        availableTo: profileData.availableTo,
        availableDays: profileData.availableDays ?? [],
        contactNumber: profileData.contactNumber,
        profilePicture: profileData.profilePicture ?? null,
        status: ExpertProfileStatus.DRAFT, // explicitly set to DRAFT on creation
      },
    });
    return {
      ...profile,
      message: 'Expert profile submitted successfully! Admin will review your profile and documents.',
    };
  }

  // Additional methods for document upload and review will go here
  async uploadDocument(userId: string, dto: UploadDocumentDto) {
    // Check if expert profile exists
   const profile =  await this.getProfile(userId);
  
    if(profile.status === 'PENDING' ){
        throw new BadRequestException('Cannot upload documents ater profile submission. Please wait for admin review.');
    }
  
    if(profile.documents.length >= 5){
        throw new BadRequestException('Document upload limit reached. Please contact support for assistance.');
    }
   
    //upload the document
    const document = await this.prisma.expertDocument.create({
        data:{
            expertId:profile.id,
            type:dto.type,
            name:dto.name,
            fileUrl:dto.fileUrl
        }
    })    
    return {
        ...document,
        message:'Document Uploaded successfully!'
    }
}

 //  Get my documents 
  async getMyDocuments(userId: string) {
    const profile = await this.getProfile(userId);

    return this.prisma.expertDocument.findMany({
      where: { expertId: profile.id },
      orderBy: { createdAt: 'desc' },
    });
  }

  //Delete the document
  async deleteDocument(userId: string, documentId: string) {
    const profile = await this.getProfile(userId);
    
    const document = await this.prisma.expertDocument.findUnique({
      where: { id: documentId },
    });
    if (!document || document.expertId !== profile.id) {
      throw new NotFoundException('Document not found');
    }
    if(document.status === 'VERIFIED') throw new BadRequestException('Cannot delete verified documents. Please contact support for assistance.');

   
    await this.prisma.expertDocument.delete({
      where: { id: documentId },
    });
    return { message: 'Document deleted successfully' };
}


//submit for the review
async submitForReview(userId: string) {
    const profile = await this.getProfile(userId);
    if(profile.status === 'APPROVED'){
        throw new BadRequestException('Cannot submit for review. Profile is already approved.');
    }
    if(profile.status === 'PENDING'){
        throw new BadRequestException('Profile is already under review. Please wait for admin response.');
    }

  // 3. Check required documents
    const documents = profile.documents;

    const hasDegreeOrCert = documents.some(
      d => d.type === 'DEGREE' || d.type === 'CERTIFICATION',
    );
    const hasIdentity = documents.some(d => d.type === 'IDENTITY');

    if (!hasDegreeOrCert) {
      throw new BadRequestException(
        'Please upload at least one DEGREE or CERTIFICATION document',
      );
    }
    
    if (!hasIdentity) {
      throw new BadRequestException(
        'Please upload your IDENTITY document (citizenship or passport)',
      );
    }

    // 4. Mark profile as submitted for review
    await this.prisma.expertProfile.update({
      where: { userId },
      data: { status: 'PENDING' },
    });

    // 5. Get user details for email
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // 6. Notify admin — fire and forget
    const adminEmail = this.config.get<string>('ADMIN_EMAIL');
    this.mailer.sendMail({
      to: adminEmail,
      subject: '🌱 New Expert Profile Ready for Review - HamroKisan',
        template: 'admin-expert-notification',
      context: {
        expertName: user.name,
        expertEmail: user.email,
        specialization: profile.specialization.join(', '),
        experienceYears: profile.experienceYears,
        contactNumber: profile.contactNumber,
        documents: documents.map(d => ({
          name: d.name,
          type: d.type,
        })),
        reviewUrl: `${this.config.get<string>('APP_URL')}/admin/expert-profiles`,
      },
    }).catch(err => console.error('Admin notification email failed:', err));

    return {
      message: 'Profile submitted for review successfully. Admin will review your profile and documents.',
    };
  }

  //Approval and rejection logic will be handled in AdminService since only admin can approve or reject the profile. The service will update the profile status and send email notification to expert about the decision.
}