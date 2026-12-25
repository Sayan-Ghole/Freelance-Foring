
import 'dotenv/config';
import dns from 'node:dns';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import connectDB from './config/db.js';
import { User, Category, Product } from './models/index.js';

// MongoDB Atlas DNS workaround
dns.setServers(['8.8.8.8', '8.8.4.4']);

const categories = [
  {
    name: 'Jewellery',
    slug: 'jewellery',
    description: 'Handmade clay jewellery and accessories.',
    displayOrder: 1
  },
  {
    name: 'Home Decor',
    slug: 'home-decor',
    description: 'Beautiful handmade clay decorations for your home.',
    displayOrder: 2
  },
  {
    name: 'Miniatures',
    slug: 'miniatures',
    description: 'Tiny handmade clay creations and collectibles.',
    displayOrder: 3
  },
  {
    name: 'Gift Items',
    slug: 'gift-items',
    description: 'Unique handmade clay gifts for special occasions.',
    displayOrder: 4
  }
];

const products = [
  {
    name: 'Pastel Floral Clay Earrings',
    slug: 'pastel-floral-clay-earrings',
    category: 'jewellery',
    price: 299,
    discountPrice: 249,
    stock: 15,
    materials: 'Air-dry clay, acrylic paint, stainless steel hooks',
    preparationTime: '3-4 business days',
    description: 'Beautiful handmade pastel floral earrings, perfect for everyday outfits and special occasions.',
    isFeatured: true,
    tags: ['earrings', 'floral', 'handmade']
  },
  {
    name: 'Cute Clay Pendant Necklace',
    slug: 'cute-clay-pendant-necklace',
    category: 'jewellery',
    price: 349,
    discountPrice: 299,
    stock: 12,
    materials: 'Polymer clay, necklace chain, acrylic paint',
    preparationTime: '3-5 business days',
    description: 'A cute handmade clay pendant necklace with unique colours and patterns.',
    isFeatured: true,
    tags: ['necklace', 'pendant', 'jewellery']
  },
  {
    name: 'Mini Clay Trinket Tray',
    slug: 'mini-clay-trinket-tray',
    category: 'home-decor',
    price: 399,
    discountPrice: 349,
    stock: 10,
    materials: 'Air-dry clay, acrylic paint, protective varnish',
    preparationTime: '4-5 business days',
    description: 'A decorative handmade tray for storing rings, earrings and other tiny accessories.',
    isFeatured: true,
    tags: ['tray', 'home decor', 'storage']
  },
  {
    name: 'Handmade Clay Fridge Magnets',
    slug: 'handmade-clay-fridge-magnets',
    category: 'home-decor',
    price: 199,
    stock: 20,
    materials: 'Air-dry clay, acrylic paint, magnets',
    preparationTime: '2-3 business days',
    description: 'Colourful handmade clay magnets that add personality to your refrigerator.',
    tags: ['magnets', 'decoration', 'handmade']
  },
  {
    name: 'Miniature Clay Food Set',
    slug: 'miniature-clay-food-set',
    category: 'miniatures',
    price: 249,
    discountPrice: 219,
    stock: 15,
    materials: 'Polymer clay, acrylic paint',
    preparationTime: '3-4 business days',
    description: 'Adorable miniature food creations made with detailed handmade clay work.',
    isFeatured: true,
    tags: ['miniature', 'food', 'collectible']
  },
  {
    name: 'Tiny Clay Animal Figurines',
    slug: 'tiny-clay-animal-figurines',
    category: 'miniatures',
    price: 299,
    stock: 12,
    materials: 'Air-dry clay, acrylic paint, varnish',
    preparationTime: '3-5 business days',
    description: 'Cute tiny handmade animal figurines for collectors and miniature lovers.',
    tags: ['animals', 'miniatures', 'figurines']
  },
  {
    name: 'Personalised Clay Name Keychain',
    slug: 'personalised-clay-name-keychain',
    category: 'gift-items',
    price: 199,
    discountPrice: 179,
    stock: 20,
    materials: 'Air-dry clay, acrylic paint, keychain ring',
    preparationTime: '4-5 business days',
    description: 'A personalised handmade clay keychain, perfect for birthdays and thoughtful gifts.',
    isFeatured: true,
    tags: ['personalised', 'keychain', 'gift']
  },
  {
    name: 'Cute Clay Gift Hamper',
    slug: 'cute-clay-gift-hamper',
    category: 'gift-items',
    price: 599,
    discountPrice: 549,
    stock: 8,
    materials: 'Handmade clay accessories, gift packaging',
    preparationTime: '5-7 business days',
    description: 'A thoughtfully arranged handmade clay gift hamper for your loved ones.',
    tags: ['gift', 'hamper', 'handmade']
  }
];

async function seedDatabase() {
  try {
    await connectDB();

    // 1. Create or update admin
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

    console.log('Admin account ready.');

    // 2. Create categories
    const categoryMap = {};

    for (const category of categories) {
      const savedCategory = await Category.findOneAndUpdate(
        { slug: category.slug },
        {
          $setOnInsert: category
        },
        { upsert: true, new: true }
      );

      categoryMap[category.slug] = savedCategory._id;
    }

    console.log('Categories ready:', categories.length);

    // 3. Create products without overwriting existing products
    let inserted = 0;

    for (const product of products) {
      const { category, ...productData } = product;

      const result = await Product.updateOne(
        { slug: product.slug },
        {
          $setOnInsert: {
            ...productData,
            category: categoryMap[category],
            images: [],
            isActive: true
          }
        },
        { upsert: true }
      );

      if (result.upsertedCount > 0) {
        inserted++;
      }
    }

    console.log('Products inserted:', inserted);
    console.log('Total sample products:', products.length);

    // 4. Verify database records
    console.log('Total categories:', await Category.countDocuments());
    console.log('Total products:', await Product.countDocuments());
    console.log('Active products:', await Product.countDocuments({ isActive: true }));

    console.log('\nFORING DATABASE SEED COMPLETED SUCCESSFULLY.');

  } catch (error) {
    console.error('Database seeding failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase();
