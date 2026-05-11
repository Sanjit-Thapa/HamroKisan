import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {} // Define a custom JWT authentication guard by extending the built-in AuthGuard from the @nestjs/passport package, specifying 'jwt' as the strategy to use for authentication, allowing you to protect routes in your application by applying this guard to ensure that only authenticated users with valid JWT tokens can access those routes