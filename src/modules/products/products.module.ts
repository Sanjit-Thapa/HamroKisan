import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
@Module({
    providers: [ProductsService],// Register the ProductsService as a provider in the module, making it available for dependency injection throughout the module, allowing other components such as controllers to use its methods to perform business logic related to products
    controllers: [ProductsController],
    imports: [PrismaModule],
})
export class ProductsModule {}
