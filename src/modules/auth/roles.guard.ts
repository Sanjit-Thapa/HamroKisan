//Roles Guard is a custom guard in NestJS that implements role-based access control by checking if the authenticated user has the required roles to access a specific route or controller. It uses the Reflector service to retrieve role metadata set by the custom Roles decorator and compares it with the user's role to determine access permissions.
import {Injectable, CanActivate, ExecutionContext} from '@nestjs/common'; // Import necessary decorators and interfaces from the @nestjs/common package to create a guard in NestJS, which is used to implement role-based access control by determining whether a user has the required roles to access a specific route or controller
import { Reflector } from '@nestjs/core'; // Import the Reflector class from the @nestjs/core package, which is used to access metadata set by custom decorators (like the Roles decorator) in NestJS, allowing you to retrieve role information attached to route handlers or controllers for authorization purposes
import { ROLES_KEY } from './roles.decorator'; // Import the ROLES_KEY constant from the roles.decorator file, which is used to retrieve the roles metadata set by the custom Roles decorator for role-based access control in the RolesGuard
@Injectable() // Mark the RolesGuard class as injectable, allowing it to be used as a provider in NestJS and injected into controllers or other services where role-based access control is needed
export class RolesGuard implements CanActivate { // Implement the CanActivate interface to create a guard that determines whether a user can access a route based on their roles
    constructor(private reflector: Reflector) {} // Inject the Reflector service to access metadata set by decorators for role-based access control in the constructor of the RolesGuard

    canActivate(context: ExecutionContext): boolean { // Implement the canActivate method to define the logic for checking if a user has the required roles to access a route
        const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [ // Use the Reflector to retrieve the required roles metadata set by the Roles decorator for the current route handler or controller, allowing you to determine which roles are needed for access
            context.getHandler(), // Get the route handler (method) being accessed
            context.getClass(), // Get the controller class being accessed
        ]);
        if (!requiredRoles) { // If no roles are required for the route, allow access by returning true
            return true;
        }
        const { user } = context.switchToHttp().getRequest(); // Extract the user object from the request, which should contain information about the authenticated user, including their roles
        return requiredRoles.some((role) => user.role === role); // Check if the user's role matches any of the required roles for the route, allowing access if there is a match by returning true, otherwise deny access by returning false
    }
}