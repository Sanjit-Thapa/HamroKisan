import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { MailerService } from '@nestjs-modules/mailer';
import { ConfigService } from '@nestjs/config';
import { CreateProductRequestDto} from './dto/product-request.dto';
import { ReviewProductRequestDto, ReviewAction } from './dto/review-product-request.dto';
@Injectable()
export class ProductRequestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mailService: MailerService,
    private readonly configService: ConfigService,
  ) {}

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-');
  }

  // ── Farmer submits a new product request ──────────────────
  async createRequest(userId: string, dto: CreateProductRequestDto) {

    // 1. Check if category exists
    const category = await this.prisma.category.findUnique({
      where: { id: dto.categoryId },
    });
    if (!category) throw new NotFoundException('Category not found');

    // 2. Check if product already exists in global catalog
    const existingProduct = await this.prisma.product.findFirst({
      where: { name: { equals: dto.name, mode: 'insensitive' } },
      include:{category:true}
    });
    if (existingProduct) {
      throw new BadRequestException(
        `${dto.name} already exists in the catalog under category name ${existingProduct.category.name}. Create a listing instead.`,
      );
    }

    // 3. Check if farmer already has a PENDING request for same product name
    const existingRequest = await this.prisma.productRequest.findFirst({
      where: {
        name: { equals: dto.name, mode: 'insensitive' },
        requestedById: userId,
        status: 'PENDING',
      },
    });
    if (existingRequest) {
      throw new BadRequestException(
        `You already have a pending request for "${dto.name}". Please wait for admin review.`,
      );
    }

    // 4. Create the request
    const slug = this.generateSlug(dto.name);
    return this.prisma.productRequest.create({
      data: {
        name: dto.name,
        description: dto.description,
        slug,
        categoryId: dto.categoryId,
        requestedById: userId,
      },
      include: { category: true },
    });
  }

  // ── Farmer views their own requests ───────────────────────
  async getMyRequests(userId: string) {
    return this.prisma.productRequest.findMany({
      where: { requestedById: userId },
      include: {
        category: true,
        approvedProduct: true, // shows the linked product if approved
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // ── Admin views all requests ───────────────────────────────
  async getAllRequests(status?: string) {
    return this.prisma.productRequest.findMany({
      where: status ? { status: status as any } : {},
      include: {
        category: true,
        requestedBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // ── Admin approves or rejects a request ───────────────────
  async reviewRequest(id: string, dto: ReviewProductRequestDto) {

    // 1. Find the request
    const request = await this.prisma.productRequest.findUnique({
      where: { id },
      include: {
        requestedBy: true,
        category: true,
      },
    });
    
    if (!request) throw new NotFoundException('Product request not found');

    // 2. Make sure it is still pending
    if (request.status !== 'PENDING') {
      throw new BadRequestException(
        `This request has already been ${request.status.toLowerCase()}.`,
      );
    }

    // ── REJECT path ─────────────────────────────────────────
    if (dto.action === ReviewAction.REJECT) {
      if (!dto.rejectionReason) {
        throw new BadRequestException(
          'A rejection reason is required when rejecting a request.',
        );
      }

      await this.prisma.productRequest.update({
        where: { id },
        data: {
          status: 'REJECTED',
          rejectionReason: dto.rejectionReason,
        },
      });

      // Notify farmer of rejection
      await this.mailService.sendMail({
        to: request.requestedBy.email,
        subject: 'Your product request was not approved — HamroKisan',
        template: 'product-request-rejected',
        context: {
          farmerName: request.requestedBy.name,
          productName: request.name,
          categoryName: request.category.name,
          rejectionReason: dto.rejectionReason,
          resubmitUrl: `${this.configService.get<string>('APP_URL')}/dashboard`,
        },
      }).catch(err => console.error('Rejection email failed:', err));

      return {
        message: `"${request.name}" request has been rejected.`,
      };
    }

    // ── APPROVE path ─────────────────────────────────────────
    const result = await this.prisma.$transaction(async (tx) => {

      // 1. Add product to global catalog
      const newProduct = await tx.product.create({
        data: {
          name: request.name,
          slug: request.slug,
          description: request.description,
          categoryId: request.categoryId,
          sourceRequestId: request.id,
        },
      });

      // 2. Mark request as approved
      await tx.productRequest.update({
        where: { id },
        data: { status: 'APPROVED' },
      });

      return newProduct;
    });

    // 3. Notify farmer of approval (outside transaction — email is not a db operation)
    await this.mailService.sendMail({
      to: request.requestedBy.email,
      subject: `Your product request was approved — HamroKisan 🌱`,
      template: 'product-request-approved',
      context: {
        farmerName: request.requestedBy.name,
        productName: request.name,
        categoryName: request.category.name,
        listingUrl: `${this.configService.get<string>('APP_URL')}/dashboard`,
      },
    }).catch(err => console.error('Approval email failed:', err));

    return {
      message: `"${request.name}" has been approved and added to the catalog.`,
      product: result,
    };
  }
}
