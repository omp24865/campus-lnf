/**
 * seed.js — Populate MongoDB with demo users and items for development.
 *
 * Usage:
 *   cd server
 *   node seed.js          # seed data
 *   node seed.js --clear  # wipe all data only
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const User = require('./models/User');
const Item = require('./models/Item');

// ─── Demo data ────────────────────────────────────────────────────────────────

const DEMO_USERS = [
  { name: 'Aryan Mehta',   email: 'aryan@campus.edu',  password: 'demo1234' },
  { name: 'Priya Sharma',  email: 'priya@campus.edu',  password: 'demo1234' },
  { name: 'Rohan Gupta',   email: 'rohan@campus.edu',  password: 'demo1234' },
];

const ITEM_TEMPLATES = [
  // Lost items
  {
    title: 'Black Samsung Galaxy S23',
    description: 'Lost my black Samsung phone near the library entrance. Has a cracked screen protector and a blue case. Lock screen shows a mountain photo.',
    category: 'lost',
    location: 'Library',
    daysAgo: 1,
    userIndex: 0,
    status: 'open',
  },
  {
    title: 'Brown Leather Wallet',
    description: 'Lost my brown leather wallet. Contains student ID, debit card, and some cash. Very important to get back.',
    category: 'lost',
    location: 'Cafeteria',
    daysAgo: 2,
    userIndex: 1,
    status: 'open',
  },
  {
    title: 'Blue JanSport Backpack',
    description: 'Left my blue backpack in the CS lab block. Has a keychain on the zipper and my notebook inside with name on it.',
    category: 'lost',
    location: 'Lab Block',
    daysAgo: 3,
    userIndex: 2,
    status: 'open',
  },
  {
    title: 'Silver Apple AirPods Pro',
    description: 'Lost AirPods Pro case (white) near the sports ground. Case has a small scratch on the lid. Still connected to Find My.',
    category: 'lost',
    location: 'Sports Ground',
    daysAgo: 0,
    userIndex: 0,
    status: 'open',
  },
  {
    title: 'Set of Keys with Red Keychain',
    description: 'Lost a bunch of keys — hostel room key, bike key, and locker key. Red rubber keychain shaped like a star.',
    category: 'lost',
    location: 'Hostel',
    daysAgo: 4,
    userIndex: 1,
    status: 'open',
  },
  {
    title: 'HP Laptop Charger (65W)',
    description: 'Left my HP laptop charger in the library reading room. Black, 65W. Has my name written with a marker near the plug.',
    category: 'lost',
    location: 'Library',
    daysAgo: 1,
    userIndex: 2,
    status: 'open',
  },

  // Found items
  {
    title: 'Found: Black Mobile Phone',
    description: 'Found a black phone (looks like a Samsung) near the library main entrance. Screen is locked. Handed to the front desk — claim with ID.',
    category: 'found',
    location: 'Library',
    daysAgo: 1,
    userIndex: 1,
    status: 'open',
  },
  {
    title: 'Found: Wallet Near Cafeteria',
    description: 'Found a brown leather wallet on the cafeteria table. Contains some cards. Please describe the cards inside to claim.',
    category: 'found',
    location: 'Cafeteria',
    daysAgo: 2,
    userIndex: 2,
    status: 'open',
  },
  {
    title: 'Found: Bunch of Keys',
    description: 'Found keys with a red star-shaped keychain near the hostel block B. Come describe the keys to claim them.',
    category: 'found',
    location: 'Hostel',
    daysAgo: 4,
    userIndex: 0,
    status: 'claimed',
  },
  {
    title: 'Found: Blue Backpack',
    description: 'Found a blue JanSport backpack left in Lab 3 (CSE block). Has notebooks inside. Please contact to claim.',
    category: 'found',
    location: 'Lab Block',
    daysAgo: 3,
    userIndex: 1,
    status: 'open',
  },
  {
    title: 'Found: Student ID Card',
    description: 'Found a student ID card near the admin block. Belongs to a 3rd year student. DM me to collect it.',
    category: 'found',
    location: 'Admin Block',
    daysAgo: 0,
    userIndex: 2,
    status: 'open',
  },
  {
    title: 'Found: Glasses (Spectacles)',
    description: 'Found reading glasses in a brown case near the auditorium seats after the seminar. Black frame, thin lenses.',
    category: 'found',
    location: 'Auditorium',
    daysAgo: 5,
    userIndex: 0,
    status: 'open',
  },
];

// ─── Seeder ───────────────────────────────────────────────────────────────────

async function seed() {
  const shouldClear = process.argv.includes('--clear');

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected');

    // Clear existing data
    console.log('\n🗑  Clearing existing users and items…');
    await User.deleteMany({});
    await Item.deleteMany({});
    console.log('   Done.');

    if (shouldClear) {
      console.log('\n✅ Database cleared. Exiting.');
      process.exit(0);
    }

    // Create users
    console.log('\n👤 Creating demo users…');
    const salt = await bcrypt.genSalt(10);
    const createdUsers = await Promise.all(
      DEMO_USERS.map(async (u) => {
        const hashed = await bcrypt.hash(u.password, salt);
        return User.create({ name: u.name, email: u.email, password: hashed });
      })
    );
    createdUsers.forEach((u) => console.log(`   ✓ ${u.name} (${u.email})`));

    // Create items
    console.log('\n📦 Creating demo items…');
    const now = new Date();
    const createdItems = await Promise.all(
      ITEM_TEMPLATES.map((template) => {
        const date = new Date(now);
        date.setDate(date.getDate() - template.daysAgo);

        return Item.create({
          title: template.title,
          description: template.description,
          category: template.category,
          location: template.location,
          date,
          image: null,
          userId: createdUsers[template.userIndex]._id,
          status: template.status,
        });
      })
    );
    console.log(`   Created ${createdItems.length} items.`);

    console.log('\n🎉 Seed complete!');
    console.log('\nDemo login credentials:');
    DEMO_USERS.forEach((u) => {
      console.log(`   📧 ${u.email}  🔑 ${u.password}`);
    });

    process.exit(0);
  } catch (err) {
    console.error('\n❌ Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
