const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding ...');

  // 1. Create Users
  const passwordHash = await bcrypt.hash('password123', 12);

  const priya = await prisma.user.upsert({
    where: { email: 'priya@example.com' },
    update: {},
    create: {
      id: uuidv4(),
      email: 'priya@example.com',
      name: 'Priya Sharma',
      password_hash: passwordHash,
      role: 'STUDENT',
      isVerified: true,
      year: '3rd Year',
      course: 'Computer Science',
      hostel: 'Ganga Hostel',
      interests: JSON.stringify(['Coding', 'Photography', 'Music']),
    },
  });

  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      id: uuidv4(),
      email: 'admin@example.com',
      name: 'Admin User',
      password_hash: passwordHash,
      role: 'ADMIN',
      isVerified: true,
    },
  });

  console.log({ priya, admin });

  // 2. Create Menu Items (for today and tomorrow)
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const menuItems = [
    { name: 'Aloo Paratha', category: 'Breakfast', isVegetarian: true, rating: 4.5 },
    { name: 'Paneer Butter Masala', category: 'Lunch', isVegetarian: true, rating: 4.8 },
    { name: 'Chicken Curry', category: 'Lunch', isVegetarian: false, rating: 4.7 },
    { name: 'Dal Makhani', category: 'Dinner', isVegetarian: true, rating: 4.6 },
    { name: 'Rice', category: 'Dinner', isVegetarian: true, rating: 4.0 },
  ];

  for (const item of menuItems) {
    await prisma.menuItem.create({
      data: {
        ...item,
        date: today,
      },
    });
  }

  // 3. Create Events
  const events = [
    {
      title: 'Tech Talk: AI in 2025',
      description: 'Join us for an insightful session on the future of AI.',
      location: 'Auditorium',
      startTime: new Date(today.getTime() + 10 * 60 * 60 * 1000), // 10 AM
      category: 'Academic',
      organizer: 'Tech Club',
    },
    {
      title: 'Music Night',
      description: 'Live performance by the college band.',
      location: 'Open Air Theatre',
      startTime: new Date(today.getTime() + 18 * 60 * 60 * 1000), // 6 PM
      category: 'Social',
      organizer: 'Music Club',
    },
  ];

  for (const event of events) {
    await prisma.event.create({
      data: event,
    });
  }

  // 4. Create Groups
  const groups = [
    { name: 'Coding Club', description: 'For all the code wizards!', category: 'Academic', isOfficial: true },
    { name: 'Photography Society', description: 'Capture the moments.', category: 'Arts', isOfficial: true },
    { name: 'Weekend Trekkers', description: 'Exploring nearby hills.', category: 'Social', isOfficial: false },
  ];

  for (const group of groups) {
    await prisma.group.create({
      data: group,
    });
  }

  // 5. Create Posts
  await prisma.post.create({
    data: {
      content: 'Anyone up for a hackathon this weekend?',
      authorId: priya.id,
      tags: 'Hackathon,Coding',
      likes: {
        create: { userId: admin.id }
      }
    }
  });

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
