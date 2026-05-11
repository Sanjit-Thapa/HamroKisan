import { Body, Controller, Req, Post,Delete,Get,Param, Patch } from '@nestjs/common';
import { ExpertProfileService } from './expert-profile.service';
import { CreateExpertProfileDto } from './dto/submit-expert-profile.dto';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';//
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { UploadDocumentDto } from './dto/upload-document.dto';
import { IsApprovedGuard } from '../auth/guards/is-approved.guard';

@Controller('expert-profile')
@UseGuards(JwtAuthGuard, RolesGuard)

export class ExpertProfileController {

constructor(private readonly expertProfileService: ExpertProfileService) {}
      // Expert — get own profile
  @Get('profile')
  @Roles(Role.Expert)
  getProfile(@Req() req) {
    return this.expertProfileService.getProfile(req.user.id);
  }

  // Expert — submit profile details
  // NO IsApprovedGuard — expert not approved yet at this point
  @Post('submit-profile')
  @Roles(Role.Expert)
  submitProfile(@Req() req, @Body() dto: CreateExpertProfileDto) {
    return this.expertProfileService.submitProfile(dto, req.user.id);
  }

  // Expert — upload a document
  @Post('upload-document')
  @Roles(Role.Expert)
  uploadDocument(@Req() req, @Body() dto: UploadDocumentDto) {
    return this.expertProfileService.uploadDocument(req.user.id, dto);
  }

  // Expert — get own documents
  @Get('documents')
  @Roles(Role.Expert)
  getMyDocuments(@Req() req) {
    return this.expertProfileService.getMyDocuments(req.user.id);
  }

  // Expert — delete a document
  @Delete('documents/:documentId')
  @Roles(Role.Expert)
  deleteDocument(@Req() req, @Param('documentId') documentId: string) {
    return this.expertProfileService.deleteDocument(req.user.id, documentId);
  }

  // Expert — submit for review (triggers admin email)
  @Post('submit-for-review')
  @Roles(Role.Expert)
  submitForReview(@Req() req) {
    return this.expertProfileService.submitForReview(req.user.id);
  }

  // @Patch('update-profile')
  // @Roles(Role.Expert)
  // updateProfile(@Req() req, @Body() dto: CreateExpertProfileDto) {
  //   return this.expertProfileService.updateProfile(req.user.id, dto);
  // }
}
