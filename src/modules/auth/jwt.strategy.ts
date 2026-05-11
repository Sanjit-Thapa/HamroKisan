import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class jwtStrategy extends PassportStrategy(Strategy) {
    constructor(private configService: ConfigService) {    
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), // Configure the JWT strategy to extract the JWT token from the Authorization header of incoming requests, allowing the strategy to validate the token for authentication purposes
            secretOrKey: configService.get<string>('JWT_SECRET') || '' // Set the secret key used to sign and verify JWT tokens, ensuring that only tokens signed with this key are considered valid for authentication in your application
        });
    }
    // Implement the validate method to define as what the jwt contains in the payload and how the JWT payload should be validated and what information should be returned for authenticated users, allowing you to control the authentication flow and access to protected routes in your application
    async validate(payload: { id: number, email: string, role: string }) {
        return payload; // Return the payload (which contains user information extracted from the JWT token) for use in authenticated routes
    }
}