import { Body, Controller, Get,Post,UseGuards,Request } from '@nestjs/common';

import { FarmerService } from './farmer.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CreateFarmerProfileDto } from './farmerdto/farmerProfile.dto';
import { Role } from '@prisma/client';
@Controller('farmer')
export class FarmerController {
  constructor(private readonly farmerService: FarmerService) {}
    
  @Get('profile')
  @UseGuards(JwtAuthGuard)  // Apply the JWT authentication guard to protect this route, ensuring that only authenticated users with valid JWT tokens can access the endpoint for retrieving farmer profiles, which helps secure the application and restrict access to authorized users only
  getProfile(@Request() req) {
    // Implement the logic for retrieving a farmer profile here, such as fetching the profile information from the database using the FarmerService and returning it as a response to the client when a GET request is made to the /farmer/profile endpoint
    console.log(req.user.id,"userId in controller"); // Log the user ID extracted from the request object to the console for debugging purposes, allowing you to verify that the correct user ID is being received when a GET request is made to the /farmer/profile endpoint
    return {    message: 'Farmer profile retrieved successfully! and the dashboard will be opened next' }; // Return a simple message as a response to indicate that the farmer profile has been successfully retrieved, allowing you to confirm that the route is working correctly and that only authorized users can access it
  }

  @Post('submit-profile')
  @UseGuards(JwtAuthGuard,RolesGuard)  // Apply the JWT authentication guard to protect this route, ensuring that only authenticated users with valid JWT tokens can access the endpoint for submitting farmer profiles, which helps secure the application and restrict access to authorized users only
  @Roles(Role.Farmer) // Use a custom Roles decorator to specify that only users with the 'farmer' role can access this route, enforcing role-based access control and ensuring that only authorized farmers can submit their profiles through this endpoint, enhancing the security and integrity of the farmer-related functionalities in the application
  async submitProfile(@Body() FarmerProfileData: CreateFarmerProfileDto, @Request() req) {
    console.log(req.user.id,"userId in submit profile controller"); // Log the user ID extracted from the request object to the console for debugging purposes, allowing you to verify that the correct user ID is being received when a POST request is made to the /farmer/submit-profile endpoint
    // Implement the logic for submitting a farmer profile here, such as validating the input data, saving the profile information to the database using the FarmerService, and returning an appropriate response to the client indicating the success or failure of the profile submission process
    return this.farmerService.submitProfile(FarmerProfileData,req.user.id); // Return the result of the farmer profile submission, allowing you to confirm that the route is working correctly and that only authorized users can access it
  }
}

