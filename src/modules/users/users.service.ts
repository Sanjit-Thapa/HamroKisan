import { Injectable, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { MailService } from '../../mail/mail.service';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { CreateUserDto } from './dto/users.dto';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mailService: MailService,// Inject the MailService to send verification emails to users after registration, allowing the service to handle email-related functionality such as sending verification emails with unique tokens to users for account activation
    private readonly configService: ConfigService,// Inject the ConfigService to access application configuration values, such as the application URL, which can be used to construct verification links in emails and other configuration-dependent functionality within the UsersService
  ) {}

  async createUser(createUserDto: CreateUserDto) {
    const existing = await this.prisma.user.findUnique({ 
      where: { email: createUserDto.email } // Check if a user with the provided email already exists in the database, allowing the service to prevent duplicate registrations and ensure that each email address is unique in the system
    });
    if (existing) throw new ConflictException('Email already in use');

    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
    const verificationToken = uuidv4();// Generate a unique verification token using the uuid library, allowing the service to create a secure and random token that can be sent to the user's email for account verification purposes after registration
    const VerificationTokenExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // Token expires in 24 hours

    const user = await this.prisma.user.create({
      data: {
        email: createUserDto.email,
        password: hashedPassword,
        name: createUserDto.name,
        role: createUserDto.role,
        verificationToken,
        verificationTokenExpiresAt: VerificationTokenExpiresAt,
      },
    });
    // Dont wait and send the verification email asynchronously, allowing the user creation process to complete without blocking while the email is being sent, and ensuring that the user receives a response promptly after registration while the email is sent in the background
     this.mailService.sendVerificationEmail(
      user.email,
      user.name,
      verificationToken,
      this.configService.get<string>('APP_URL') ?? 'http://localhost:3000', // Pass the application URL from the configuration to construct the verification link in the email, allowing the user to click on the link to verify their email address and activate their account after registration
    );

    const { password, verificationToken: token, ...result } = user;
    return { 
      ...result, 
      message: 'Registration successful! Please check your email to verify your account.' 
    }; // Return the created user object without the password and verification token, along with a message prompting the user to check their email for verification, providing feedback on the registration process and guiding the user to complete the email verification step to activate their account.
  }

  async verifyEmail(token: string) {
 
  
  const user = await this.prisma.user.findUnique({
    where: { verificationToken: token },
  });
  
  
  if (!user) throw new BadRequestException('Invalid or expired verification token');
  
  
  if (user.verificationTokenExpiresAt && user.verificationTokenExpiresAt < new Date()) // Check if the verification token has expired by comparing the current date with the token's expiration date, allowing the service to ensure that only valid and non-expired tokens can be used for email verification, and providing appropriate feedback if the token is no longer valid
    {
    throw new BadRequestException('Verification token has expired');
  }

  await this.prisma.user.update({
    where: { id: user.id },
    data: { isVerified: true, verificationToken: null, verificationTokenExpiresAt: null },
  });

  return { message: 'Email verified successfully! You can now log in.' };
}

  async findAllUsers() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }
}