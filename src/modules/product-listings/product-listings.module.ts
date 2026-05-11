import { Module } from '@nestjs/common';
import { FarmerListingsController } from './product-listings.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { FarmerListingsService } from './product-listings.service';
import { AdminService } from '../admin/admin.service';
import { AdminModule } from '../admin/admin.module';
@Module({
    imports:[PrismaModule,AdminModule],
    controllers:[FarmerListingsController],
    providers:[FarmerListingsService,AdminService]
})
export class ProductListingsModule {}
