import { PrismaClient, Role, FarmerProfileStatus, ExpertProfileStatus, ExpertDocumentStatus, ListingStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // ── Clean existing data ──────────────────────────────────
  await prisma.forumAnswerComment.deleteMany();
  await prisma.forumAnswerLike.deleteMany();
  await prisma.forumAnswer.deleteMany();
  await prisma.forumQuestion.deleteMany();
  await prisma.listingReview.deleteMany();
  await prisma.farmerListing.deleteMany();
  await prisma.productRequest.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.expertDocument.deleteMany();
  await prisma.expertProfile.deleteMany();
  await prisma.farmerProfile.deleteMany();
  await prisma.user.deleteMany();

  console.log('🧹 Cleaned existing data');

  // ── Hash password helper ─────────────────────────────────
  const hashPassword = async (password: string) =>
    bcrypt.hash(password, 10);

  // ═══════════════════════════════════════════════════════════
  // USERS
  // ═══════════════════════════════════════════════════════════

  // Admin
  const admin = await prisma.user.create({
    data: {
      email: 'admin@hamrokisan.com',
      password: await hashPassword('Admin@123'),
      name: 'HamroKisan Admin',
      role: Role.Admin,
      isVerified: true,
    },
  });
  console.log('✅ Admin created:', admin.email);

  // Farmer 1
  const farmer1 = await prisma.user.create({
    data: {
      email: 'farmer1@hamrokisan.com',
      password: await hashPassword('Farmer@123'),
      name: 'Ram Bahadur Thapa',
      role: Role.Farmer,
      isVerified: true,
    },
  });

  // Farmer 2
  const farmer2 = await prisma.user.create({
    data: {
      email: 'farmer2@hamrokisan.com',
      password: await hashPassword('Farmer@123'),
      name: 'Sita Devi Sharma',
      role: Role.Farmer,
      isVerified: true,
    },
  });
  console.log('✅ Farmers created');

  // Expert
  const expert = await prisma.user.create({
    data: {
      email: 'expert@hamrokisan.com',
      password: await hashPassword('Expert@123'),
      name: 'Dr. Krishna Prasad Adhikari',
      role: Role.Expert,
      isVerified: true,
    },
  });
  console.log('✅ Expert created');

  // ═══════════════════════════════════════════════════════════
  // FARMER PROFILES
  // ═══════════════════════════════════════════════════════════

  const farmerProfile1 = await prisma.farmerProfile.create({
    data: {
      userId: farmer1.id,
      farmName: 'Thapa Organic Farm',
      bio: 'Growing organic vegetables in Chitwan for over 10 years',
      location: 'Chitwan, Bagmati Province',
      cropsGrown: 'Tomato, Potato, Cabbage, Cauliflower',
      contactNumber: '9841234567',
      isSubmitted: true,
      status: FarmerProfileStatus.APPROVED,
    },
  });

  const farmerProfile2 = await prisma.farmerProfile.create({
    data: {
      userId: farmer2.id,
      farmName: 'Sharma Rice Farm',
      bio: 'Specializing in premium basmati rice cultivation in Morang',
      location: 'Morang, Koshi Province',
      cropsGrown: 'Basmati Rice, Wheat, Mustard',
      contactNumber: '9807654321',
      isSubmitted: true,
      status: FarmerProfileStatus.APPROVED,
    },
  });
  console.log('✅ Farmer profiles created');

  // ═══════════════════════════════════════════════════════════
  // EXPERT PROFILE
  // ═══════════════════════════════════════════════════════════

  const expertProfile = await prisma.expertProfile.create({
    data: {
      userId: expert.id,
      bio: 'Agricultural scientist with 15 years of experience in soil health and crop disease management',
      specialization: ['Soil Health', 'Crop Disease', 'Pest Control', 'Organic Farming'],
      experienceYears: 15,
      consultationFee: 0,
      availableFrom: '09:00',
      availableTo: '17:00',
      availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      contactNumber: '9851234567',
      status: ExpertProfileStatus.APPROVED,
    },
  });

  // Expert documents
  await prisma.expertDocument.createMany({
    data: [
      {
        expertId: expertProfile.id,
        name: 'BSc Agriculture — Tribhuvan University 2008',
        type: 'DEGREE',
        fileUrl: 'https://placeholder.com/degree.pdf',
        status: ExpertDocumentStatus.VERIFIED,
      },
      {
        expertId: expertProfile.id,
        name: 'NCAP Registration License 2021',
        type: 'LICENSE',
        fileUrl: 'https://placeholder.com/license.pdf',
        status: ExpertDocumentStatus.VERIFIED,
      },
      {
        expertId: expertProfile.id,
        name: 'Citizenship Card',
        type: 'IDENTITY',
        fileUrl: 'https://placeholder.com/identity.pdf',
        status: ExpertDocumentStatus.VERIFIED,
      },
    ],
  });
  console.log('✅ Expert profile and documents created');

  // ═══════════════════════════════════════════════════════════
  // CATEGORIES
  // ═══════════════════════════════════════════════════════════

  const categories = await Promise.all([
    prisma.category.create({
      data: {
        name: 'Vegetables',
        slug: 'vegetables',
        description: 'Fresh farm vegetables',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Grains',
        slug: 'grains',
        description: 'Rice, wheat, maize and other grains',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Fruits',
        slug: 'fruits',
        description: 'Fresh seasonal fruits',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Spices',
        slug: 'spices',
        description: 'Fresh and dried spices',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Dairy',
        slug: 'dairy',
        description: 'Milk, ghee, paneer and dairy products',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Herbs',
        slug: 'herbs',
        description: 'Medicinal and culinary herbs',
      },
    }),
  ]);

  const [vegetables, grains, fruits, spices] = categories;
  console.log('✅ Categories created');

  // ═══════════════════════════════════════════════════════════
  // PRODUCTS
  // ═══════════════════════════════════════════════════════════

  const products = await Promise.all([
    // Vegetables
    prisma.product.create({
      data: {
        name: 'Tomato',
        slug: 'tomato',
        description: 'Fresh red tomatoes',
        categoryId: vegetables.id,
      },
    }),
    prisma.product.create({
      data: {
        name: 'Potato',
        slug: 'potato',
        description: 'Farm fresh potatoes',
        categoryId: vegetables.id,
      },
    }),
    prisma.product.create({
      data: {
        name: 'Cabbage',
        slug: 'cabbage',
        description: 'Fresh green cabbage',
        categoryId: vegetables.id,
      },
    }),
    // Grains
    prisma.product.create({
      data: {
        name: 'Basmati Rice',
        slug: 'basmati-rice',
        description: 'Premium long grain basmati rice',
        categoryId: grains.id,
      },
    }),
    prisma.product.create({
      data: {
        name: 'Wheat',
        slug: 'wheat',
        description: 'Fresh harvested wheat',
        categoryId: grains.id,
      },
    }),
    // Fruits
    prisma.product.create({
      data: {
        name: 'Mango',
        slug: 'mango',
        description: 'Sweet Nepali mangoes',
        categoryId: fruits.id,
      },
    }),
    prisma.product.create({
      data: {
        name: 'Banana',
        slug: 'banana',
        description: 'Fresh organic bananas',
        categoryId: fruits.id,
      },
    }),
    // Spices
    prisma.product.create({
      data: {
        name: 'Turmeric',
        slug: 'turmeric',
        description: 'Fresh ground turmeric',
        categoryId: spices.id,
      },
    }),
    prisma.product.create({
      data: {
        name: 'Ginger',
        slug: 'ginger',
        description: 'Fresh organic ginger',
        categoryId: spices.id,
      },
    }),
  ]);

  const [tomato, potato, , basmatiRice] = products;
  console.log('✅ Products created');

  // ═══════════════════════════════════════════════════════════
  // FARMER LISTINGS
  // ═══════════════════════════════════════════════════════════

  await prisma.farmerListing.createMany({
    data: [
      {
        farmerId: farmerProfile1.id,
        productId: tomato.id,
        price: 80,
        quantity: 500,
        unit: 'kg',
        status: ListingStatus.ACTIVE,
        images: [],
      },
      {
        farmerId: farmerProfile1.id,
        productId: potato.id,
        price: 45,
        quantity: 1000,
        unit: 'kg',
        status: ListingStatus.ACTIVE,
        images: [],
      },
      {
        farmerId: farmerProfile2.id,
        productId: basmatiRice.id,
        price: 120,
        quantity: 2000,
        unit: 'kg',
        status: ListingStatus.ACTIVE,
        images: [],
      },
    ],
  });
  console.log('✅ Farmer listings created');

  // ═══════════════════════════════════════════════════════════
  // FORUM QUESTIONS AND ANSWERS
  // ═══════════════════════════════════════════════════════════

  const question1 = await prisma.forumQuestion.create({
    data: {
      title: 'Why are my tomato leaves turning yellow?',
      body: 'I have been growing tomatoes in Chitwan for 3 years. This season the leaves are turning yellow from the bottom up. What could be causing this?',
      tags: ['tomato', 'disease', 'vegetables'],
      images: [],
      askedById: farmer1.id,
    },
  });

  const question2 = await prisma.forumQuestion.create({
    data: {
      title: 'Best time to plant rice in Morang?',
      body: 'I am planning to expand my rice cultivation this year. What is the best time to plant in Morang district and what variety do you recommend?',
      tags: ['rice', 'grains', 'morang'],
      images: [],
      askedById: farmer2.id,
    },
  });

  // Expert answers
  await prisma.forumAnswer.create({
    data: {
      body: 'Yellow leaves from the bottom up is usually a sign of nitrogen deficiency or early blight fungal disease. Check the soil pH first — tomatoes prefer 6.0 to 6.8. Apply balanced NPK fertilizer and ensure proper drainage. If you see dark spots on leaves, it may be early blight — spray copper fungicide every 7 days.',
      images: [],
      questionId: question1.id,
      answeredById: expert.id,
    },
  });

  await prisma.forumAnswer.create({
    data: {
      body: 'In Morang the best time for main season rice (Chaite) is Baisakh to Jestha (April to June). For monsoon rice, transplant in Ashadh (June to July). I recommend Sukhadhan 3 or Radha 4 varieties for Terai regions as they are high yielding and disease resistant.',
      images: [],
      questionId: question2.id,
      answeredById: expert.id,
    },
  });

  console.log('✅ Forum questions and answers created');

  // ═══════════════════════════════════════════════════════════
  // DONE
  // ═══════════════════════════════════════════════════════════

  console.log('\n🌱 Seeding complete! Here are your test credentials:\n');
  console.log('👤 Admin:');
  console.log('   Email:    admin@hamrokisan.com');
  console.log('   Password: Admin@123\n');
  console.log('👨‍🌾 Farmer 1:');
  console.log('   Email:    farmer1@hamrokisan.com');
  console.log('   Password: Farmer@123\n');
  console.log('👨‍🌾 Farmer 2:');
  console.log('   Email:    farmer2@hamrokisan.com');
  console.log('   Password: Farmer@123\n');
  console.log('🧑‍🔬 Expert:');
  console.log('   Email:    expert@hamrokisan.com');
  console.log('   Password: Expert@123\n');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });