import { Controller, Param, ParseIntPipe, UseGuards, Get, Patch, Body, Query } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { AdminService } from './admin.service';
import { VerifyDocumentDto } from './dto/verify-document.dto';
import { ReviewExpertProfileDto } from './dto/review-expert.dto';
import { Role } from 'src/generated/client/client';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)  // ✅ all routes protected
@Roles('Admin')                        // ✅ all routes admin only
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard')
  getDashboard() {
    return { message: 'Welcome to the Admin Dashboard!' };
  }

  // ✅ Approve farmer
  @Patch('users/:id/approve')
  approveFarmer(@Param('id') id: string) {
    return this.adminService.approveFarmer(id);
  }

  // ✅ Reject farmer with reason
  @Patch('users/:id/reject')
  rejectFarmer(
    @Param('id') id: string,
    @Body('reason') reason: string,
  ) {
    return this.adminService.rejectFarmer(id, reason);
  }


  //Expert Management
  @Get('expert-profiles')
  getAllExpertProfiles(@Query('status') status?: string) {
    return this.adminService.getAllExpertProfiles(status);
  }

  //Verify expert document
  @Patch('documents/:id/verify')
  verifyDocument(
    @Param('id') id: string,
    @Body() dto: VerifyDocumentDto,
  ) {
    return this.adminService.verifyDocument(id, dto);
  }

  //Review expert profile
  @Patch('expert-profiles/:id/review')
  reviewExpertProfile(
    @Param('id') id: string,
    @Body() dto: ReviewExpertProfileDto,
  ) {
    return this.adminService.reviewExpertProfile(id, dto);
  }
}
//http://localhost:3000/admin/users/e869d7a3-2fd2-49d9-8792-0082672e447a/approve