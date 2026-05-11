import { IsEmail, IsNotEmpty, IsString, MinLength, Matches, IsIn, IsEnum } from 'class-validator'; // Import validation decorators from class-validator to validate the properties of the CreateUserDto class
import { Role } from '@prisma/client';

export class CreateUserDto {
    @IsNotEmpty() // Validate that the name property is not empty
    @IsString() // Validate that the name property is a string
    name: string; // Define the name property of type string    

    @IsNotEmpty() // Validate that the email property is not empty
    @IsEmail({},{message: "Email must be a valid email address"}) // Validate that the email property is a valid email address
    email: string; // Define the email property of type string

    @IsNotEmpty() // Validate that the password property is not empty
    @IsString() // Validate that the password property is a string
    @MinLength(6,{message: "Password must be at least 6 characters long"}) // Validate that the password property has a minimum length of 6 characters, you can adjust this as needed for your application's security requirements
    @Matches(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,}$/, { message: "Password must contain at least one letter and one number" }) // Validate that the password property contains at least one letter and one number, you can adjust this regex pattern as needed for your application's password strength requirements
    password: string; // Define the password property of type string, you can add validation decorators for password strength if needed

    @IsEnum(Role) // Validate that the role property is a valid enum value from the Role enum, you can adjust the error message as needed
    role: Role; // Define the role property of type Role, which is an enum defined in your Prisma schema

}
