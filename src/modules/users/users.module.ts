import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { MailModule } from 'src/mail/mail.module'; // ✅ add this
@Module({
  imports: [PrismaModule, MailModule], // Import the PrismaModule to make the PrismaService available for dependency injection in the UsersService, allowing you to use the Prisma client to interact with the database in your service methods
  controllers: [UsersController],
  providers: [UsersService], // Provide the UsersService in the module's providers array to make it available for dependency injection in the UsersController, allowing you to use the service methods to handle user-related operations such as creating users and verifying email addresses within the controller's route handlers
  exports: [UsersService] // Export the UsersService to make it available for injection in other modules, such as the AuthModule, allowing you to use the service methods for user-related operations in other parts of your application, such as verifying email addresses during authentication
})
export class UsersModule {} // Define the UsersModule, which is a NestJS module that encapsulates the user-related functionality of the application, including controllers, services, and any necessary imports such as the PrismaModule for database interactions and the MailModule for sending emails, allowing you to organize and manage all user-related features in a modular way within your NestJS application
