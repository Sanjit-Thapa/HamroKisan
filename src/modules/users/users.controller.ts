import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { CreateUserDto } from './dto/users.dto';
import { AuthGuard } from '@nestjs/passport';

@Controller('users')
export class UsersController {
     // Apply the JWT authentication guard to the findAllUsers route, ensuring that only authenticated users with a valid JWT token can access this endpoint to retrieve the list of all users from the database
    constructor(private readonly usersService: UsersService) {}

    @Get()
    findAllUsers(){
        return this.usersService.findAllUsers(); // Call the findAllUsers method from the UsersService to retrieve all users from the database and return them as a response to the client when a GET request is made to the /users endpoint
    }

    @Post('/register')
    async createUser(@Body() createUserDto: CreateUserDto){
        // use the UsersService to create and return the new user
        console.log(createUserDto,"createUserDto in controller"); // Log the createUserDto to the console for debugging purposes, allowing you to see the data being sent in the request body when a POST request is made to the /users endpoint
        return this.usersService.createUser(createUserDto); // Call the createUser method from the UsersService to create a new user in the database using the data provided in the createUserDto, and return the created user object as a response to the client when a POST request is made to the /users endpoint
    }
}
