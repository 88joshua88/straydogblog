require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');

const users = [
  {
    name: 'Maya Thornton',
    email: 'maya@straydogblog.com',
    bio: 'Ultramarathon runner and amateur cartographer. If there\'s no trail, I make one.',
    location: 'Moab, Utah',
  },
  {
    name: 'Riku Hämäläinen',
    email: 'riku@straydogblog.com',
    bio: 'Finnish photographer chasing light at the edges of the world.',
    location: 'Rovaniemi, Finland',
  },
  {
    name: 'Sole Reyes',
    email: 'sole@straydogblog.com',
    bio: 'Motorcycle mechanic by day, Patagonia wanderer by any chance I get.',
    location: 'Buenos Aires, Argentina',
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    await User.deleteMany({});
    console.log('Cleared existing users');

    const created = await User.insertMany(users);
    console.log(`Seeded ${created.length} users:`);
    created.forEach(u => console.log(`  - ${u.name} (${u.email})`));

    await mongoose.disconnect();
    console.log('Done. Check your MongoDB Atlas collection: straydogblog > users');
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
