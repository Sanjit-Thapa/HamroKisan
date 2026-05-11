import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCategoryDto } from './dto/categories.dto';

@Injectable()
export class CategoriesService {

    constructor(private prisma: PrismaService) {}

    // Helper function to generate slug from category name
    private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')  // remove special characters
      .replace(/\s+/g, '-');          // replace spaces with hyphens
  }

  async createCategory(dto: CreateCategoryDto) {
            // trim  the name for consistency
        const name = dto.name.trim();
       const slug = this.generateSlug(name);    // slug gets lowercased inside generateSlug

 
  if (!slug) {
    // If slug is empty after generation, it means the name was invalid (e.g., only special characters)
    throw new BadRequestException('Invalid category name');
  }

  const existing = await this.prisma.category.findFirst({
    where: {
        OR: [{ slug}, { name: { equals: name, mode: 'insensitive' } }] // Check for existing category with same slug or name
    },  
  });
  if (existing) throw new ConflictException('Category already exists');

  try {
    return await this.prisma.category.create({
      data: { name, description: dto.description, slug },
    });
  } catch (error) {
    throw new ConflictException('Category already exists');
  }
}

  async getAllCategories() {
    return await this.prisma.category.findMany({
      orderBy: { name: 'asc', }, // Sort categories by creation date in ascending order
    });
  }

  async getOneCategory(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id } // Include related products when fetching the category
    });
    if (!category) throw new BadRequestException('Category not found');
    return category;
  }

  async deleteCategory(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
    });
    if (!category) throw new BadRequestException('Category not found');
    return await this.prisma.category.delete({
      where: { id },
    });
  }

  async updateCategory(id: string, dto: CreateCategoryDto) {
    const category = await this.prisma.category.findUnique({
      where: { id },
    });
    if (!category) throw new BadRequestException('Category not found'); 

    return await this.prisma.category.update({
      where: { id },
      data: { name: dto.name, description: dto.description },
    });
  }

}