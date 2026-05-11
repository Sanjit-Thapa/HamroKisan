import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class IsApprovedGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const userId = request.user?.id;
    const userRole = request.user?.role;

    if (!userId) {
      throw new ForbiddenException('You must be logged in');
    }

    // Check based on role
    if (userRole === Role.Farmer) {
      const farmerProfile = await this.prisma.farmerProfile.findUnique({
        where: { userId },
      });

      if (!farmerProfile) {
        throw new ForbiddenException(
          'Please submit your farmer profile first',
        );
      }

      if (farmerProfile.status !== 'APPROVED') {
        throw new ForbiddenException(
          'Your farmer profile has not been approved yet. Please wait for admin approval.',
        );
      }
    }

    if (userRole === Role.Expert) {
      const expertProfile = await this.prisma.expertProfile.findUnique({
        where: { userId },
      });

      if (!expertProfile) {
        throw new ForbiddenException(
          'Please submit your expert profile first',
        );
      }

      if (expertProfile.status !== 'APPROVED') {
        throw new ForbiddenException(
          'Your expert profile has not been approved yet. Please wait for admin approval.',
        );
      }
    }

    return true;
  }
}