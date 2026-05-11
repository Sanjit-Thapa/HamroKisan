import { Module } from '@nestjs/common';
import { ProductRequestsController } from './product-request.controller';
import { ProductRequestsService } from './product-request.service';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  controllers: [ProductRequestsController],
  providers: [ProductRequestsService],
  imports: [PrismaModule] // Import the PrismaModule to make it's one instance of the prisma services available in the ProductRequestModule to be used in the ProductRequestService for database operations related to product requests
})
export class ProductRequestModule {}
