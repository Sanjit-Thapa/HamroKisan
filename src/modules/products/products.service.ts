import { Injectable,BadRequestException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateProductDto } from './dto/products.dto';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

    private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')  // remove special characters
      .replace(/\s+/g, '-');          // replace spaces with hyphens
  }
    async createProduct(dto: CreateProductDto) {

        const categoryExists = await this.prisma.category.findUnique({
            where: { id: dto.categoryId },
        });

        if (!categoryExists) {
            throw new BadRequestException('Category not found');
        }
        const name = dto.name.trim();
        const slug = this.generateSlug(name);    // slug gets lowercased inside generateSlug

        if (!slug) {
          // If slug is empty after generation, it means the name was invalid (e.g., only special characters)
          throw new BadRequestException('Invalid product name');
        }

        const existing = await this.prisma.product.findFirst({
            where: {
                OR: [{ slug}, { name: { equals: dto.name, mode: 'insensitive' } }] // Check for existing product with same slug or name
            },
        });
        if (existing) throw new BadRequestException('Product with the same name already exists');

        try {
            return await this.prisma.product.create({
                data: {
                    name,
                    description: dto.description,
                    slug,
                    categoryId: dto.categoryId
                },include: { category: true }
            });
        }
        catch (error) {
            throw new BadRequestException('Product with the same name already exists');
        }
    }

    async getAllProducts(categoryId?: string) {
        const where = categoryId ? { categoryId } : {};// If categoryId is provided, filter products by that category; otherwise, return all products
        return await this.prisma.product.findMany({
            where,
            include: { category: true },
            orderBy: { name: 'asc' },
        });
    }

    async getProductById(id: string) {
        const product = await this.prisma.product.findUnique({
            where: { id },
            include: { category: true },
        });
        if (!product) throw new BadRequestException('Product not found');
        return product;
    }

}
