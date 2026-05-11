import { Controller, UseGuards,Post,Body, Get, Query, Param } from '@nestjs/common';
import { ProductsService } from './products.service';
import { Role } from '@prisma/client';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateProductDto } from './dto/products.dto';


@Controller('products')
export class ProductsController {

    constructor(private productsService: ProductsService) {}

    @Post('/create')
    @UseGuards(JwtAuthGuard, RolesGuard)  // ✅ all routes protected
    @Roles(Role.Admin)                        // ✅ all routes admin only
    async createProduct(@Body() dto: CreateProductDto) {
        return this.productsService.createProduct(dto); // Call the createProduct method of the ProductsService with the data from the request body to create a new product in the database, allowing the client to add new products to the system
    }

    @Get('')
    async getAllProducts(@Query('categoryId') categoryId?: string ) {
        // Logic to retrieve and return all products from the database using the ProductsService
        return this.productsService.getAllProducts(categoryId); // Call the getAllProducts method of the ProductsService to fetch and return all products, allowing clients to view the list of available products in the system
    }

    @Get(':id')
    async getProductById(@Param('id') id: string) {
        // Logic to retrieve and return a specific product by its ID from the database using the ProductsService
        return this.productsService.getProductById(id); // Call the getProductById method of the ProductsService to fetch and return a specific product based on the provided ID, allowing clients to view details of a specific product in the system
    }



}
