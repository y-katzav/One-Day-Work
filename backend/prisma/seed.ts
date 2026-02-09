import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data
  await prisma.chatMessage.deleteMany();
  await prisma.review.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.shiftMatch.deleteMany();
  await prisma.shiftSkill.deleteMany();
  await prisma.shift.deleteMany();
  await prisma.workerSkill.deleteMany();
  await prisma.workerAvailability.deleteMany();
  await prisma.workerProfile.deleteMany();
  await prisma.businessProfile.deleteMany();
  await prisma.skill.deleteMany();
  await prisma.user.deleteMany();

  console.log('Cleaned existing data');

  // Create Skills
  const skills = await Promise.all([
    // Kitchen
    prisma.skill.create({ data: { name: 'Baking', category: 'kitchen' } }),
    prisma.skill.create({ data: { name: 'Line Cook', category: 'kitchen' } }),
    prisma.skill.create({ data: { name: 'Prep Cook', category: 'kitchen' } }),
    prisma.skill.create({ data: { name: 'Dishwasher', category: 'kitchen' } }),
    prisma.skill.create({ data: { name: 'Barista', category: 'kitchen' } }),
    prisma.skill.create({ data: { name: 'Pastry Chef', category: 'kitchen' } }),
    // Retail
    prisma.skill.create({ data: { name: 'Cashier', category: 'retail' } }),
    prisma.skill.create({ data: { name: 'Stock Clerk', category: 'retail' } }),
    prisma.skill.create({ data: { name: 'Customer Service', category: 'retail' } }),
    prisma.skill.create({ data: { name: 'Visual Merchandising', category: 'retail' } }),
    // Warehouse
    prisma.skill.create({ data: { name: 'Forklift Operator', category: 'warehouse' } }),
    prisma.skill.create({ data: { name: 'Packing', category: 'warehouse' } }),
    prisma.skill.create({ data: { name: 'Inventory Management', category: 'warehouse' } }),
    prisma.skill.create({ data: { name: 'Loading/Unloading', category: 'warehouse' } }),
    // Cleaning
    prisma.skill.create({ data: { name: 'General Cleaning', category: 'cleaning' } }),
    prisma.skill.create({ data: { name: 'Deep Cleaning', category: 'cleaning' } }),
    prisma.skill.create({ data: { name: 'Laundry', category: 'cleaning' } }),
    // Events
    prisma.skill.create({ data: { name: 'Event Setup', category: 'events' } }),
    prisma.skill.create({ data: { name: 'Waiter/Waitress', category: 'events' } }),
    prisma.skill.create({ data: { name: 'Bartender', category: 'events' } }),
    // Hospitality
    prisma.skill.create({ data: { name: 'Front Desk', category: 'hospitality' } }),
    prisma.skill.create({ data: { name: 'Housekeeping', category: 'hospitality' } }),
    prisma.skill.create({ data: { name: 'Concierge', category: 'hospitality' } }),
    // Delivery
    prisma.skill.create({ data: { name: 'Delivery Driver', category: 'delivery' } }),
    prisma.skill.create({ data: { name: 'Bike Courier', category: 'delivery' } }),
    // Construction
    prisma.skill.create({ data: { name: 'General Labor', category: 'construction' } }),
    prisma.skill.create({ data: { name: 'Painting', category: 'construction' } }),
    prisma.skill.create({ data: { name: 'Carpentry', category: 'construction' } }),
  ]);

  console.log(`Created ${skills.length} skills`);

  const passwordHash = await bcrypt.hash('password123', 10);

  // Create Business Users & Profiles
  const businesses = [
    { email: 'sweetbakery@test.com', phone: '+11111111111', name: 'Sweet Morning Bakery', category: 'bakery' as const, address: '123 Main St, New York, NY 10001', lat: 40.7128, lng: -74.006, desc: 'Artisan bakery specializing in sourdough and pastries' },
    { email: 'urbancafe@test.com', phone: '+12222222222', name: 'Urban Grind Cafe', category: 'cafe' as const, address: '456 Broadway, New York, NY 10012', lat: 40.7228, lng: -73.998, desc: 'Specialty coffee shop with light bites' },
    { email: 'marios@test.com', phone: '+13333333333', name: "Mario's Italian Kitchen", category: 'restaurant' as const, address: '789 Mulberry St, New York, NY 10013', lat: 40.7188, lng: -73.997, desc: 'Family-style Italian restaurant since 1985' },
    { email: 'freshmart@test.com', phone: '+14444444444', name: 'FreshMart Grocery', category: 'supermarket' as const, address: '321 Park Ave, New York, NY 10016', lat: 40.7488, lng: -73.978, desc: 'Organic grocery store with local produce' },
    { email: 'grandhotel@test.com', phone: '+15555555555', name: 'Grand Plaza Hotel', category: 'hotel' as const, address: '500 5th Ave, New York, NY 10036', lat: 40.7538, lng: -73.982, desc: 'Luxury boutique hotel in Midtown' },
    { email: 'fastship@test.com', phone: '+16666666666', name: 'FastShip Warehouse', category: 'warehouse' as const, address: '100 Industrial Blvd, Brooklyn, NY 11201', lat: 40.6892, lng: -73.985, desc: 'E-commerce fulfillment center' },
  ];

  const createdBusinesses = [];
  for (const biz of businesses) {
    const user = await prisma.user.create({
      data: { email: biz.email, phone: biz.phone, passwordHash, type: 'business', verified: true, phoneVerified: true },
    });
    const profile = await prisma.businessProfile.create({
      data: {
        userId: user.id,
        name: biz.name,
        category: biz.category,
        description: biz.desc,
        address: biz.address,
        latitude: biz.lat,
        longitude: biz.lng,
        ratingAvg: 3.5 + Math.random() * 1.5,
      },
    });
    createdBusinesses.push({ user, profile });
  }
  console.log(`Created ${createdBusinesses.length} businesses`);

  // Create Worker Users & Profiles
  const workers = [
    { email: 'john@test.com', phone: '+17771111111', name: 'John Smith', bio: 'Experienced baker with 5 years in artisan bread', rate: 18, radius: 15, skillIdxs: [0, 2, 5] },
    { email: 'maria@test.com', phone: '+17772222222', name: 'Maria Garcia', bio: 'Professional barista and pastry enthusiast', rate: 16, radius: 20, skillIdxs: [4, 0, 5] },
    { email: 'james@test.com', phone: '+17773333333', name: 'James Wilson', bio: 'Kitchen all-rounder, can handle any station', rate: 20, radius: 10, skillIdxs: [1, 2, 3, 18] },
    { email: 'sarah@test.com', phone: '+17774444444', name: 'Sarah Johnson', bio: 'Retail veteran with excellent customer service', rate: 15, radius: 25, skillIdxs: [6, 7, 8, 9] },
    { email: 'mike@test.com', phone: '+17775555555', name: 'Mike Brown', bio: 'Warehouse specialist, forklift certified', rate: 22, radius: 30, skillIdxs: [10, 11, 12, 13] },
    { email: 'emily@test.com', phone: '+17776666666', name: 'Emily Davis', bio: 'Hospitality professional, fluent in 3 languages', rate: 17, radius: 20, skillIdxs: [20, 21, 22, 18, 19] },
    { email: 'carlos@test.com', phone: '+17777777777', name: 'Carlos Rodriguez', bio: 'Event setup and bartending specialist', rate: 19, radius: 15, skillIdxs: [17, 18, 19] },
    { email: 'lisa@test.com', phone: '+17778888888', name: 'Lisa Chen', bio: 'Reliable cleaner and housekeeper', rate: 16, radius: 25, skillIdxs: [14, 15, 16, 21] },
    { email: 'david@test.com', phone: '+17779999999', name: 'David Kim', bio: 'Fast delivery driver, knows every street', rate: 18, radius: 35, skillIdxs: [23, 24] },
    { email: 'anna@test.com', phone: '+17770000000', name: 'Anna Kowalski', bio: 'Construction helper and painter', rate: 20, radius: 20, skillIdxs: [25, 26, 27] },
  ];

  const createdWorkers = [];
  for (const w of workers) {
    const user = await prisma.user.create({
      data: { email: w.email, phone: w.phone, passwordHash, type: 'worker', verified: true, phoneVerified: true },
    });
    const profile = await prisma.workerProfile.create({
      data: {
        userId: user.id,
        name: w.name,
        bio: w.bio,
        hourlyRateMin: w.rate,
        travelRadiusKm: w.radius,
        ratingAvg: 3.0 + Math.random() * 2.0,
        reliabilityScore: 0.7 + Math.random() * 0.3,
        totalExperienceHours: Math.floor(Math.random() * 500),
        avgResponseMinutes: 5 + Math.floor(Math.random() * 25),
      },
    });

    // Add skills
    for (const idx of w.skillIdxs) {
      if (skills[idx]) {
        await prisma.workerSkill.create({
          data: { workerId: profile.id, skillId: skills[idx].id, yearsExperience: Math.random() * 5 },
        });
      }
    }

    // Add availability (weekdays 8am-6pm)
    for (let day = 1; day <= 5; day++) {
      await prisma.workerAvailability.create({
        data: { workerId: profile.id, dayOfWeek: day, startTime: '08:00', endTime: '18:00', isAvailable: true },
      });
    }

    createdWorkers.push({ user, profile });
  }
  console.log(`Created ${createdWorkers.length} workers`);

  // Create some sample shifts
  const now = new Date();
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const dayAfter = new Date(now.getTime() + 48 * 60 * 60 * 1000);

  const shifts = [
    {
      businessIdx: 0, title: 'Baker Assistant - Morning Shift', desc: 'Help with morning bread production and pastry prep',
      start: new Date(tomorrow.setHours(6, 0, 0, 0)), end: new Date(tomorrow.setHours(14, 0, 0, 0)),
      rate: 20, skillIdxs: [0, 2], urgency: 'high' as const,
    },
    {
      businessIdx: 1, title: 'Barista - Afternoon Coverage', desc: 'Cover afternoon shift, must know espresso machines',
      start: new Date(tomorrow.setHours(12, 0, 0, 0)), end: new Date(tomorrow.setHours(20, 0, 0, 0)),
      rate: 17, skillIdxs: [4], urgency: 'medium' as const,
    },
    {
      businessIdx: 2, title: 'Line Cook - Dinner Rush', desc: 'Need experienced line cook for busy dinner service',
      start: new Date(tomorrow.setHours(16, 0, 0, 0)), end: new Date(tomorrow.setHours(23, 0, 0, 0)),
      rate: 22, skillIdxs: [1, 2], urgency: 'critical' as const,
    },
    {
      businessIdx: 3, title: 'Cashier - Weekend Coverage', desc: 'Weekend cashier needed, POS experience preferred',
      start: new Date(dayAfter.setHours(9, 0, 0, 0)), end: new Date(dayAfter.setHours(17, 0, 0, 0)),
      rate: 16, skillIdxs: [6, 8], urgency: 'low' as const,
    },
    {
      businessIdx: 4, title: 'Housekeeping - Day Shift', desc: 'Room turnover and deep cleaning for hotel rooms',
      start: new Date(tomorrow.setHours(8, 0, 0, 0)), end: new Date(tomorrow.setHours(16, 0, 0, 0)),
      rate: 18, skillIdxs: [14, 21], urgency: 'medium' as const,
    },
    {
      businessIdx: 5, title: 'Warehouse Packer - Overnight', desc: 'Pack and prepare orders for next-day delivery',
      start: new Date(tomorrow.setHours(22, 0, 0, 0)), end: new Date(dayAfter.setHours(6, 0, 0, 0)),
      rate: 24, skillIdxs: [11, 13], urgency: 'high' as const,
    },
  ];

  for (const s of shifts) {
    const biz = createdBusinesses[s.businessIdx];
    const shift = await prisma.shift.create({
      data: {
        businessId: biz.profile.id,
        title: s.title,
        description: s.desc,
        startTime: s.start,
        endTime: s.end,
        hourlyRate: s.rate,
        latitude: biz.profile.latitude + (Math.random() - 0.5) * 0.01,
        longitude: biz.profile.longitude + (Math.random() - 0.5) * 0.01,
        address: biz.profile.address,
        urgencyLevel: s.urgency,
        status: 'open',
      },
    });

    // Add required skills
    for (const idx of s.skillIdxs) {
      if (skills[idx]) {
        await prisma.shiftSkill.create({
          data: { shiftId: shift.id, skillId: skills[idx].id },
        });
      }
    }
  }
  console.log(`Created ${shifts.length} shifts`);

  console.log('✅ Seeding complete!');
  console.log('\nTest accounts (password: password123):');
  console.log('Business: sweetbakery@test.com, urbancafe@test.com, marios@test.com');
  console.log('Workers: john@test.com, maria@test.com, james@test.com');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
