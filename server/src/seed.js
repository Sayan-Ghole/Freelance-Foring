
import 'dotenv/config';
import dns from 'node:dns';
import bcrypt from 'bcryptjs';
import connectDB from './config/db.js';
import { User } from './models/index.js';

// DNS workaround for MongoDB Atlas
dns.setServers(['8.8.8.8', '8.8.4.4']);

async function seedAdmin() {
  try {
    await connectDB();

    const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env');
    }

    const passwordHash = await bcrypt.hash(adminPassword, 12);

    await User.updateOne(
      { email: adminEmail },
      {
        $set: {
          name: 'Foring Admin',
          email: adminEmail,
          passwordHash,
          role: 'admin'
        }
      },
      { upsert: true }
    );

    console.log('Admin account created/updated successfully.');
    console.log(`Admin email: ${adminEmail}`);
  } catch (error) {
    console.error('Admin seeding failed:', error.message);
    process.exitCode = 1;
  } finally {
    process.exit();
  }
}

seedAdmin();
