import { Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Module({
  providers: [PrismaService], //Provide the PrismaService in the PrismaModule, making it available for dependency injection in other modules that import PrismaModule, allowing you to use the Prisma client to interact with the database in your service methods
  exports: [PrismaService] // Export the PrismaService so that it can be imported and used in other modules that import PrismaModule, allowing you to use the Prisma client to interact with the database in your service methods across different modules in your application
})
export class PrismaModule {}
