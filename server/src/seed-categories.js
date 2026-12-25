
import 'dotenv/config';
import dns from 'node:dns';
import connectDB from './config/db.js';
import { Category } from './models/index.js';

dns.setServers(['8.8.8.8', '8.8.4.4']);

const categories = [
  { name: 'Gift Items', slug: 'gift-items', displayOrder: 1 },
  { name: 'Jewellery', slug: 'jewellery', displayOrder: 2 },
  { name: 'Miniatures', slug: 'miniatures', displayOrder: 3 },
  { name: 'Home Decor', slug: 'home-decor', displayOrder: 4 }
];

async function seedCategories() {
  try {
    await connectDB();

    for (const category of categories) {
      await Category.updateOne(
        { slug: category.slug },
        {
          $set: {
            ...category,
            isActive: true
          }
        },
        { upsert: true }
      );
    }

    console.log('Four categories created/activated successfully.');

    const result = await Category.find({ isActive: true }).sort('displayOrder');
    console.log(result.map(c => `${c.name} - ${c._id}`).join('\n'));
  } catch (error) {
    console.error('Category seeding failed:', error.message);
    process.exitCode = 1;
  } finally {
    process.exit();
  }
}

seedCategories();
