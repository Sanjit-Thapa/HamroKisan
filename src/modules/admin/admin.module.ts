import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { ConfigModule } from '@nestjs/config';
import { MailerModule } from '@nestjs-modules/mailer';
@Module({
  imports: [PrismaModule,MailerModule,ConfigModule], // Import the PrismaModule to make the PrismaService available for dependency injection in the AdminService, allowing you to use the Prisma client to interact with the database in your service methods for admin-related operations
  controllers: [AdminController],
  providers: [AdminService], // Provide the AdminService in the module's providers array to make it available for dependency injection in the AdminController, allowing you to use the service methods to handle admin-related operations such as managing users and overseeing application settings within the controller's route handlers

})
export class AdminModule {}
