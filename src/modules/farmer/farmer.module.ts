import { Module } from '@nestjs/common';
import { FarmerController } from './farmer.controller';
import { FarmerService } from './farmer.service';
import { PrismaModule } from '../../prisma/prisma.module';
import { AdminModule } from '../admin/admin.module';
import { AdminService } from '../admin/admin.service';

@Module({
  imports: [PrismaModule,AdminModule],
  controllers: [FarmerController],
  providers: [FarmerService,AdminService],// a
})
export class FarmerModule {}