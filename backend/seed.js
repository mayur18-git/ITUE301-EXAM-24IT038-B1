require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('./config/db');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

const hubs = [
  { name: 'Mumbai Central Hub', city: 'Mumbai', pincode: '400001', isOperational: true },
  { name: 'Delhi North Hub',    city: 'Delhi',   pincode: '110001', isOperational: true },
  { name: 'Bangalore Tech Hub', city: 'Bangalore', pincode: '560001', isOperational: true },
  { name: 'Chennai Port Hub',   city: 'Chennai', pincode: '600001', isOperational: false },
];

const seed = async () => {
  await connectDB();

  await Hub.deleteMany({});
  await Hub.insertMany(hubs);
  console.log(`Seeded ${hubs.length} hubs`);

  const existing = await Customer.findOne({ email: 'agent@swiftparcel.com' });
  if (!existing) {
    const hashed = await bcrypt.hash('Agent@123', 10);
    await Customer.create({
      name: 'SwiftParcel Agent',
      email: 'agent@swiftparcel.com',
      password: hashed,
      role: 'agent',
    });
    console.log('Agent user created: agent@swiftparcel.com / Agent@123');
  } else {
    console.log('Agent user already exists, skipping');
  }

  await mongoose.disconnect();
  console.log('Seed complete');
};

seed().catch((err) => { console.error(err); process.exit(1); });
