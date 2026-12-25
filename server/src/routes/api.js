import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import slugify from 'slugify';

import {
  User,
  Category,
  Product,
  Order
} from '../models/index.js';

import {
  protect,
  adminOnly
} from '../middleware/auth.js';

const r = Router();

const safeUser = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  phone: u.phone
});

// Create authenticated session
const session = (res, u) =>
  res.cookie(
    'token',
    jwt.sign(
      { id: u._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    ),
    {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 864e5
    }
  );

// ==============================
// AUTHENTICATION
// ==============================

// Register
r.post('/auth/register', async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password || password.length < 8) {
      return res.status(400).json({
        message: 'Name, valid email and password (8+ characters) are required'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (await User.findOne({ email: normalizedEmail })) {
      return res.status(409).json({
        message: 'Email already registered'
      });
    }

    const u = await User.create({
      name,
      email: normalizedEmail,
      passwordHash: await bcrypt.hash(password, 12),
      phone
    });

    session(res, u);

    res.status(201).json({
      user: safeUser(u)
    });
  } catch (e) {
    next(e);
  }
});

// Login - UPDATED
r.post('/auth/login', async (req, res, next) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password || '';

    const u = await User.findOne({ email });

    if (!u || !await bcrypt.compare(password, u.passwordHash)) {
      return res.status(401).json({
        message: 'Incorrect email or password'
      });
    }

    session(res, u);

    res.json({
      user: safeUser(u)
    });
  } catch (e) {
    next(e);
  }
});

// Logout
r.post('/auth/logout', (req, res) => {
  res.clearCookie('token').json({
    message: 'Logged out'
  });
});

// Current user
r.get('/auth/me', protect, (req, res) => {
  res.json({
    user: safeUser(req.user)
  });
});

// ==============================
// PUBLIC CATEGORIES
// ==============================

r.get('/categories', async (req, res, next) => {
  try {
    res.json(
      await Category.find({ isActive: true })
        .sort('displayOrder name')
    );
  } catch (e) {
    next(e);
  }
});

// ==============================
// PUBLIC PRODUCTS
// ==============================

// Product listing
r.get('/products', async (req, res, next) => {
  try {
    const { q, category, sort, featured } = req.query;

    const filter = {
      isActive: true
    };

    if (q) {
      filter.name = {
        $regex: q,
        $options: 'i'
      };
    }

    if (category) {
      filter.category = category;
    }

    if (featured === 'true') {
      filter.isFeatured = true;
    }

    const sortMap = {
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      newest: { createdAt: -1 }
    };

    const page = Math.max(
      1,
      Number(req.query.page) || 1
    );

    const limit = 12;

    const [items, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name slug')
        .sort(sortMap[sort] || { createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),

      Product.countDocuments(filter)
    ]);

    res.json({
      items,
      total,
      page,
      pages: Math.ceil(total / limit)
    });
  } catch (e) {
    next(e);
  }
});

// Single product
r.get('/products/:slug', async (req, res, next) => {
  try {
    const p = await Product.findOne({
      slug: req.params.slug,
      isActive: true
    }).populate('category', 'name slug');

    if (!p) {
      return res.status(404).json({
        message: 'Product not found'
      });
    }

    res.json(p);
  } catch (e) {
    next(e);
  }
});

// ==============================
// CUSTOMER ORDERS
// ==============================

// Create order
r.post('/orders', protect, async (req, res, next) => {
  try {
    const { items, shippingAddress } = req.body;

    if (
      !Array.isArray(items) ||
      !items.length ||
      !shippingAddress?.name ||
      !shippingAddress?.phone ||
      !shippingAddress?.address ||
      !shippingAddress?.pincode ||
      !shippingAddress?.city ||
      !shippingAddress?.state
    ) {
      return res.status(400).json({
        message: 'Complete delivery details and cart are required'
      });
    }

    let subtotal = 0;
    const snapshot = [];

    for (const line of items) {
      const p = await Product.findById(line.productId);
      const qty = Number(line.quantity);

      if (
        !p ||
        !p.isActive ||
        !Number.isInteger(qty) ||
        qty < 1 ||
        qty > 10 ||
        p.stock < qty
      ) {
        return res.status(400).json({
          message: `Insufficient stock or invalid item: ${p?.name || 'product'}`
        });
      }

      const price = p.discountPrice ?? p.price;

      subtotal += price * qty;

      snapshot.push({
        product: p._id,
        productName: p.name,
        image: p.images[0] || '',
        quantity: qty,
        price
      });
    }

    const shippingFee = subtotal >= 999 ? 0 : 60;

    const order = await Order.create({
      user: req.user._id,
      items: snapshot,
      shippingAddress,
      subtotal,
      shippingFee,
      totalAmount: subtotal + shippingFee,
      paymentMethod: 'COD'
    });

    for (const line of snapshot) {
      await Product.findByIdAndUpdate(
        line.product,
        { $inc: { stock: -line.quantity } }
      );
    }

    res.status(201).json(order);
  } catch (e) {
    next(e);
  }
});

// Customer order history
r.get('/user/orders', protect, async (req, res, next) => {
  try {
    res.json(
      await Order.find({ user: req.user._id })
        .sort({ createdAt: -1 })
    );
  } catch (e) {
    next(e);
  }
});

// Single order
r.get('/orders/:id', protect, async (req, res, next) => {
  try {
    const o = await Order.findById(req.params.id);

    if (!o) {
      return res.sendStatus(404);
    }

    if (
      o.user.toString() !== req.user.id &&
      req.user.role !== 'admin'
    ) {
      return res.sendStatus(403);
    }

    res.json(o);
  } catch (e) {
    next(e);
  }
});

// ==============================
// ADMIN APIs
// Every admin endpoint is protected
// ==============================

// Dashboard statistics
r.get('/admin/dashboard', protect, adminOnly, async (req, res, next) => {
  try {
    const [orders, products, customers, pending] = await Promise.all([
      Order.countDocuments(),
      Product.countDocuments(),
      User.countDocuments({ role: 'user' }),
      Order.countDocuments({ orderStatus: 'Pending' })
    ]);

    const revenue = await Order.aggregate([
      {
        $match: {
          orderStatus: 'Delivered'
        }
      },
      {
        $group: {
          _id: null,
          total: {
            $sum: '$totalAmount'
          }
        }
      }
    ]);

    res.json({
      orders,
      products,
      customers,
      pending,
      revenue: revenue[0]?.total || 0
    });
  } catch (e) {
    next(e);
  }
});

// ==============================
// ADMIN PRODUCTS
// ==============================

// Get all products
r.get('/admin/products', protect, adminOnly, async (req, res, next) => {
  try {
    res.json(
      await Product.find()
        .populate('category', 'name')
        .sort({ createdAt: -1 })
    );
  } catch (e) {
    next(e);
  }
});

// Add product
r.post('/admin/products', protect, adminOnly, async (req, res, next) => {
  try {
    const b = req.body;

    const p = await Product.create({
      ...b,
      slug: slugify(b.name, {
        lower: true,
        strict: true
      }) + '-' + Date.now()
    });

    res.status(201).json(p);
  } catch (e) {
    next(e);
  }
});

// Update product
r.put('/admin/products/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const b = { ...req.body };

    if (b.name) {
      b.slug = slugify(b.name, {
        lower: true,
        strict: true
      }) + '-' + Date.now();
    }

    res.json(
      await Product.findByIdAndUpdate(
        req.params.id,
        b,
        {
          new: true,
          runValidators: true
        }
      )
    );
  } catch (e) {
    next(e);
  }
});

// Delete product
r.delete('/admin/products/:id', protect, adminOnly, async (req, res, next) => {
  try {
    await Product.findByIdAndDelete(req.params.id);

    res.json({
      message: 'Product deleted'
    });
  } catch (e) {
    next(e);
  }
});

// ==============================
// ADMIN CATEGORIES
// ==============================

// Get categories
r.get('/admin/categories', protect, adminOnly, async (req, res, next) => {
  try {
    res.json(
      await Category.find().sort('displayOrder')
    );
  } catch (e) {
    next(e);
  }
});

// Add category
r.post('/admin/categories', protect, adminOnly, async (req, res, next) => {
  try {
    res.status(201).json(
      await Category.create({
        ...req.body,
        slug: slugify(req.body.name, {
          lower: true,
          strict: true
        })
      })
    );
  } catch (e) {
    next(e);
  }
});

// Update category
r.put('/admin/categories/:id', protect, adminOnly, async (req, res, next) => {
  try {
    res.json(
      await Category.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
          new: true,
          runValidators: true
        }
      )
    );
  } catch (e) {
    next(e);
  }
});

// Deactivate category
r.delete('/admin/categories/:id', protect, adminOnly, async (req, res, next) => {
  try {
    await Category.findByIdAndUpdate(
      req.params.id,
      { isActive: false }
    );

    res.json({
      message: 'Category deactivated'
    });
  } catch (e) {
    next(e);
  }
});

// ==============================
// ADMIN ORDERS
// ==============================

// Get all orders
r.get('/admin/orders', protect, adminOnly, async (req, res, next) => {
  try {
    res.json(
      await Order.find()
        .populate('user', 'name email phone')
        .sort({ createdAt: -1 })
    );
  } catch (e) {
    next(e);
  }
});

// Update order status
r.patch('/admin/orders/:id/status', protect, adminOnly, async (req, res, next) => {
  try {
    const allowed = [
      'Pending',
      'Confirmed',
      'Processing',
      'Shipped',
      'Delivered',
      'Cancelled'
    ];

    if (!allowed.includes(req.body.orderStatus)) {
      return res.status(400).json({
        message: 'Invalid status'
      });
    }

    res.json(
      await Order.findByIdAndUpdate(
        req.params.id,
        {
          orderStatus: req.body.orderStatus
        },
        {
          new: true
        }
      )
    );
  } catch (e) {
    next(e);
  }
});

export default r;
