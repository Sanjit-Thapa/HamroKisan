import { Controller,Post,Body, Get, Query } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './authdto/logindto.dto';
import { User } from '@prisma/client';
import { UsersService } from '../users/users.service';
import { AuthGuard } from '@nestjs/passport';
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService,
    private readonly usersService: UsersService
  ) {}

  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    return await this.authService.login(loginDto.email, loginDto.password); // Call the login method of the AuthService with the email and password from the request body to authenticate the user and generate a JWT token if the credentials are valid, allowing the client to receive an authentication token for subsequent requests that require authentication
  }

  @Get('verify-email')
  async verifyEmail(@Query('token') token: string): Promise<{ message: string }> {
    
      return  this.usersService.verifyEmail(token); // Call the verifyEmail method of the UsersService with the token from the request body to verify the user's email address, allowing the client to confirm their email and activate their account if the token is valid
  }
}