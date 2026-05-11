import { Controller, UseGuards,Get, Post, Body, Param, Delete, Patch } from '@nestjs/common';
import { Roles } from '../auth/roles.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/categories.dto';
import { use } from 'passport';

@Controller('categories')
export class CategoriesController {
    constructor(private readonly categoriesService: CategoriesService) {}
    
    @UseGuards(JwtAuthGuard, RolesGuard)  // ✅ all routes protected
    @Roles('Admin')
    @Post('/create')
    async createCategory(@Body() dto: CreateCategoryDto) {  

        return this.categoriesService.createCategory(dto); // Call the createCategory method of the CategoriesService with the data from the request body to create a new category in the database, allowing the client to add new categories to the system
    }

    @Get('')
    async getAllCategories() {
        // Logic to retrieve and return all categories from the database using the CategoriesService
        return this.categoriesService.getAllCategories(); // Call the getAllCategories method of the CategoriesService to fetch and return all categories, allowing clients to view the list of available categories in the system
    }

    @Get(':id')
    async getCategoryById(@Param('id')id: string) {
        // Logic to retrieve and return a specific category by its ID from the database using the CategoriesService
        return this.categoriesService.getOneCategory(id); // Call the getCategoryById method of the CategoriesService to fetch and return a specific category based on the provided ID, allowing clients to view details of a specific category in the system
    }


    @UseGuards(JwtAuthGuard, RolesGuard)  // ✅ all routes protected
    @Roles('Admin')
    @Delete(':id')
    async deleteCategory(@Param('id')id: string) {
        // Logic to delete a specific category by its ID from the database using the CategoriesService
        return this.categoriesService.deleteCategory(id); // Call the deleteCategory method of the CategoriesService to remove a specific category based on the provided ID, allowing clients to delete categories from the system
    }


    @UseGuards(JwtAuthGuard, RolesGuard)  // ✅ all routes protected
    @Roles('Admin')
    @Patch(':id/update')
    async updateCategory(@Param('id')id: string, @Body() dto: CreateCategoryDto) {
        // Logic to update a specific category by its ID using the data from the request body and the CategoriesService
        return this.categoriesService.updateCategory(id, dto); // Call the updateCategory method of the CategoriesService with the provided ID and data to modify an existing category in the database, allowing clients to update category information in the system
    }


}
