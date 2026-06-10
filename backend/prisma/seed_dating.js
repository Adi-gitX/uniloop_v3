const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const dummyUsers = [
    {
        name: "Aarav Sharma",
        email: "aarav.sharma@example.com",
        gender: "MALE",
        bio: "Computer Science major. Love coding and coffee. ☕️💻",
        photos: ["https://randomuser.me/api/portraits/men/1.jpg"],
        course: "B.Tech CS",
        year: "3rd Year"
    },
    {
        name: "Priya Patel",
        email: "priya.patel@example.com",
        gender: "FEMALE",
        bio: "Art enthusiast and weekend traveler. Let's explore the city! 🎨✈️",
        photos: ["https://randomuser.me/api/portraits/women/2.jpg"],
        course: "B.Des",
        year: "2nd Year"
    },
    {
        name: "Rohan Verma",
        email: "rohan.verma@example.com",
        gender: "MALE",
        bio: "Gym rat and foodie. Looking for a gym buddy or a dinner date. 🏋️‍♂️🍕",
        photos: ["https://randomuser.me/api/portraits/men/3.jpg"],
        course: "BBA",
        year: "Final Year"
    },
    {
        name: "Ananya Gupta",
        email: "ananya.gupta@example.com",
        gender: "FEMALE",
        bio: "Bookworm and cat lover. 📚🐱",
        photos: ["https://randomuser.me/api/portraits/women/4.jpg"],
        course: "English Lit",
        year: "1st Year"
    },
    {
        name: "Vikram Singh",
        email: "vikram.singh@example.com",
        gender: "MALE",
        bio: "Musician. I play guitar and sing. 🎸🎤",
        photos: ["https://randomuser.me/api/portraits/men/5.jpg"],
        course: "Music",
        year: "2nd Year"
    },
    {
        name: "Sneha Reddy",
        email: "sneha.reddy@example.com",
        gender: "FEMALE",
        bio: "Dancer and dreamer. 💃✨",
        photos: ["https://randomuser.me/api/portraits/women/6.jpg"],
        course: "Dance",
        year: "3rd Year"
    },
    {
        name: "Aditya Kumar",
        email: "aditya.kumar@example.com",
        gender: "MALE",
        bio: "Tech geek and gamer. 🎮🖥️",
        photos: ["https://randomuser.me/api/portraits/men/7.jpg"],
        course: "BCA",
        year: "1st Year"
    },
    {
        name: "Ishita Roy",
        email: "ishita.roy@example.com",
        gender: "FEMALE",
        bio: "Photographer. Capturing moments. 📸",
        photos: ["https://randomuser.me/api/portraits/women/8.jpg"],
        course: "Journalism",
        year: "Final Year"
    },
    {
        name: "Kabir Das",
        email: "kabir.das@example.com",
        gender: "MALE",
        bio: "Poet and philosopher. ✍️🤔",
        photos: ["https://randomuser.me/api/portraits/men/9.jpg"],
        course: "Philosophy",
        year: "2nd Year"
    },
    {
        name: "Meera Iyer",
        email: "meera.iyer@example.com",
        gender: "FEMALE",
        bio: "Yoga instructor and nature lover. 🧘‍♀️🌿",
        photos: ["https://randomuser.me/api/portraits/women/10.jpg"],
        course: "Psychology",
        year: "3rd Year"
    }
];

async function main() {
    console.log('Start seeding dating profiles...');

    for (const u of dummyUsers) {
        // 1. Create User
        const user = await prisma.user.upsert({
            where: { email: u.email },
            update: {},
            create: {
                email: u.email,
                name: u.name,
                avatar: u.photos[0],
                course: u.course,
                year: u.year,
                password_hash: "dummy_hash", // Not needed for demo candidates
                isVerified: true
            }
        });

        // 2. Create Dating Profile
        await prisma.datingProfile.upsert({
            where: { userId: user.id },
            update: {
                bio: u.bio,
                gender: u.gender,
                preference: u.gender === 'MALE' ? 'FEMALE' : 'MALE',
                photos: JSON.stringify(u.photos)
            },
            create: {
                userId: user.id,
                bio: u.bio,
                gender: u.gender,
                preference: u.gender === 'MALE' ? 'FEMALE' : 'MALE',
                photos: JSON.stringify(u.photos)
            }
        });

        console.log(`Created profile for ${u.name}`);
    }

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
