
import dns from 'node:dns';
dns.setServers(['8.8.8.8', '8.8.4.4']);

import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User } from './models/index.js';

try {
  await mongoose.connect(process.env.MONGO_URI);

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const user = await User.findOne({ email });

  console.log('User found:', !!user);
  console.log('Role:', user?.role ?? 'NOT FOUND');

  if (user) {
    const matches = await bcrypt.compare(
      process.env.ADMIN_PASSWORD || '',
      user.passwordHash
    );
    console.log('Password matches .env:', matches);
  }

  await mongoose.disconnect();
} catch (error) {
  console.log('Diagnostic error:', error.message);
  process.exitCode = 1;
}
