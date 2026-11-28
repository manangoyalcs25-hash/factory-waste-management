import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing tables
  await prisma.order.deleteMany();
  await prisma.materialInventory.deleteMany();
  await prisma.wasteLog.deleteMany();
  await prisma.user.deleteMany();
  await prisma.company.deleteMany();

  // 1. Companies
  const ecoTextile = await prisma.company.create({
    data: {
      name: 'EcoTextiles Manufacturing',
      type: 'GENERATOR',
      industry: 'Textile',
      address: 'Industrial Sector 4, Gujarat',
      phone: '+91 98765 43210',
      email: 'contact@ecotextiles.com',
      verified: true
    }
  });

  const polyMelt = await prisma.company.create({
    data: {
      name: 'PolyMelt Circular Plastics',
      type: 'RECYCLER',
      industry: 'Plastic',
      address: 'Plot 12, EcoPark, Maharashtra',
      phone: '+91 98765 43211',
      email: 'hello@polymelt.com',
      verified: true
    }
  });

  const apexMills = await prisma.company.create({
    data: {
      name: 'Apex Synthetic Mills',
      type: 'BOTH',
      industry: 'Textile',
      address: 'Green Zone, Tamil Nadu',
      phone: '+91 98765 43212',
      email: 'info@apexmills.com',
      verified: true
    }
  });

  // 2. Users
  const defaultPassword = await bcrypt.hash('password123', 10);

  const adminUser = await prisma.user.create({
    data: {
      name: 'System Admin',
      email: 'admin@factorywaste.com',
      password: defaultPassword,
      role: 'ADMIN'
    }
  });

  const factoryUser = await prisma.user.create({
    data: {
      name: 'Rajesh Sharma',
      email: 'rajesh@ecotextiles.com',
      password: defaultPassword,
      role: 'FACTORY_OWNER',
      companyId: ecoTextile.id
    }
  });

  const recyclerUser = await prisma.user.create({
    data: {
      name: 'Anita Verma',
      email: 'anita@polymelt.com',
      password: defaultPassword,
      role: 'RECYCLER',
      companyId: polyMelt.id
    }
  });

  // 3. Material Inventory
  const cottonScraps = await prisma.materialInventory.create({
    data: {
      title: 'Cotton Fabric Scraps',
      description: '100% pure white cotton cutting clips from garment cutting floor. Clean and dry.',
      category: 'Textile',
      quantity: 1250,
      unit: 'kg',
      pricePerUnit: 45,
      status: 'AVAILABLE',
      companyId: ecoTextile.id
    }
  });

  const polyYarn = await prisma.materialInventory.create({
    data: {
      title: 'Polyester Yarn Waste',
      description: 'Post-spinning synthetic polyester filament waste, suitable for re-granulation.',
      category: 'Textile',
      quantity: 850,
      unit: 'kg',
      pricePerUnit: 60,
      status: 'AVAILABLE',
      companyId: apexMills.id
    }
  });

  const mixedTextile = await prisma.materialInventory.create({
    data: {
      title: 'Mixed Textile Waste',
      description: 'Blended poly-cotton offcuts suitable for insulation or shoddy yarn manufacturing.',
      category: 'Textile',
      quantity: 2100,
      unit: 'kg',
      pricePerUnit: 25,
      status: 'AVAILABLE',
      companyId: ecoTextile.id
    }
  });

  const hdpeScraps = await prisma.materialInventory.create({
    data: {
      title: 'HDPE Injection Mold Scrap',
      description: 'Uncontaminated high-density polyethylene regrind in natural color.',
      category: 'Plastic',
      quantity: 1400,
      unit: 'kg',
      pricePerUnit: 75,
      status: 'AVAILABLE',
      companyId: polyMelt.id
    }
  });

  // 4. Orders
  await prisma.order.createMany({
    data: [
      {
        orderNumber: 'ORD-1024',
        materialName: 'Cotton Fabric Scraps',
        quantity: 500,
        unit: 'kg',
        totalPrice: 22500,
        status: 'Delivered',
        deliveryDate: 'Apr 28, 2026',
        materialId: cottonScraps.id,
        buyerId: recyclerUser.id,
        sellerId: factoryUser.id,
        notes: 'Delivered to Polymelt processing unit'
      },
      {
        orderNumber: 'ORD-1025',
        materialName: 'Polyester Yarn Waste',
        quantity: 300,
        unit: 'kg',
        totalPrice: 18000,
        status: 'In Transit',
        deliveryDate: 'Apr 29, 2026',
        materialId: polyYarn.id,
        buyerId: recyclerUser.id,
        sellerId: factoryUser.id,
        notes: 'Dispatched via green logistics partner'
      },
      {
        orderNumber: 'ORD-1026',
        materialName: 'Mixed Textile Waste',
        quantity: 200,
        unit: 'kg',
        totalPrice: 5000,
        status: 'Pending',
        deliveryDate: 'Apr 30, 2026',
        materialId: mixedTextile.id,
        buyerId: recyclerUser.id,
        sellerId: factoryUser.id,
        notes: 'Awaiting pickup confirmation'
      }
    ]
  });

  // 5. Monthly Waste Trend Logs
  const monthlyLogs = [
    { month: 'Jan', wasteGenerated: 1600, materialReused: 1050, co2Saved: 380, category: 'Textile' },
    { month: 'Feb', wasteGenerated: 2000, materialReused: 1450, co2Saved: 490, category: 'Textile' },
    { month: 'Mar', wasteGenerated: 2300, materialReused: 1750, co2Saved: 590, category: 'Textile' },
    { month: 'Apr', wasteGenerated: 2100, materialReused: 1600, co2Saved: 540, category: 'Plastic' },
    { month: 'May', wasteGenerated: 2450, materialReused: 2050, co2Saved: 680, category: 'Plastic' },
    { month: 'Jun', wasteGenerated: 2800, materialReused: 2350, co2Saved: 780, category: 'Other' }
  ];

  for (const log of monthlyLogs) {
    await prisma.wasteLog.create({
      data: {
        ...log,
        year: 2026,
        companyId: ecoTextile.id
      }
    });
  }

  console.log('✅ Seeding completed successfully!');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
