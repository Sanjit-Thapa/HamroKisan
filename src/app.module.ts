import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config'; // Import ConfigModule to load environment variables
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { MailModule } from './mail/mail.module';
import { AdminModule } from './modules/admin/admin.module';
import { FarmerModule } from './modules/farmer/farmer.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { ProductsModule } from './modules/products/products.module';
import { ProductRequestModule } from './modules/product-request/product-request.module';
import { ProductListingsModule } from './modules/product-listings/product-listings.module';
import {ListingReviewsModule} from './modules/listing-reviews/listing-reviews.module'
import { ExpertProfileModule } from './modules/expert-profile/expert-profile.module';
import { ForumModule } from './modules/forum/forum.module';
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }), // Load environment variables globally, so they can be accessed in any module without needing to import ConfigModule again
    PrismaModule, // Import the PrismaModule to make it's one instance of the prisma services available in the AppModule to be used across the application without needing to import PrismaModule in every module that needs to use the prisma services
    UsersModule,
    ProductListingsModule, // Import the UsersModule to make it's controllers, service available in the AppModule
    AuthModule, MailModule, AdminModule, FarmerModule, CategoriesModule, ProductsModule,ProductRequestModule,ListingReviewsModule,ExpertProfileModule, ForumModule // Import the AuthModule to make it's controllers, service available in the AppModule
  ],
  controllers: [],
})
export class AppModule {}
//
