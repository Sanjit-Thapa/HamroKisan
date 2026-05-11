import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { jwtStrategy } from './jwt.strategy';
import { PrismaModule } from '../../prisma/prisma.module';
import { Role } from 'src/generated/client/edge';
import { RolesGuard } from './roles.guard';
import { MailModule } from 'src/mail/mail.module';
import { UsersModule } from '../users/users.module';
@Module({
  imports: [
    PrismaModule,
    PassportModule,
    ConfigModule,
    MailModule,
    UsersModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'), // ✅ reads after env is loaded
        signOptions: { expiresIn: configService.get<number>('JWT_EXPIRES_IN') ?? 604800 },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, jwtStrategy,RolesGuard],
  exports: [JwtModule],
})
export class AuthModule {}