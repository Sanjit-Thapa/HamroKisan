import { Injectable,OnModuleInit, OnModuleDestroy  } from '@nestjs/common'; // Import Injectable to make the PrismaService available for dependency injection, and OnModuleInit, OnModuleDestroy to implement lifecycle hooks for initializing and cleaning up the Prisma service if needed
import { PrismaClient } from '@prisma/client'; // Import the PrismaClient from the generated client directory, which is created based on your Prisma schema and provides methods to interact with your database

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
    constructor() {
        super(); // Call the constructor of the PrismaClient to initialize it
    }
    async onModuleInit() {
    // Initialize Prisma service if needed
    await this.$connect(); // Connect to the database when the module such as is initialized to ensure that the Prisma client is ready to use when the application starts
  }

  async onModuleDestroy() {
    // Clean up Prisma service if needed
    await this.$disconnect(); // Disconnect from the database when the module is destroyed to free up resources
  }
}
