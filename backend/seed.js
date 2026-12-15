const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Product = require('./models/Product');
const Cart = require('./models/Cart');
const Order = require('./models/Order');

dotenv.config();

const users = [
  {
    name: 'Admin User',
    email: 'admin@cartx.com',
    password: 'admin123',
    role: 'admin',
  },
  {
    name: 'John Doe',
    email: 'john@gmail.com',
    password: 'password123',
    role: 'customer',
  },
];

const products = [
  {
    title: 'iPhone 15 Pro Max',
    description: 'Titanium design, breakthrough A17 Pro chip, customizable Action button, and the most powerful iPhone camera system ever. Features a 6.7-inch Super Retina XDR display with ProMotion.',
    price: 1199.99,
    category: 'Electronics',
    stock: 15,
    images: [
      'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&q=80&w=600',
    ],
    rating: 4.8,
    numReviews: 2,
    reviews: [
      {
        name: 'Alex Smith',
        rating: 5,
        comment: 'Absolutely stunning camera and battery life is unbelievable.',
        user: new mongoose.Types.ObjectId(), // Mock User ID temporarily
      },
      {
        name: 'Sarah Connor',
        rating: 4,
        comment: 'Great phone, but the price is definitely on the higher side.',
        user: new mongoose.Types.ObjectId(),
      }
    ]
  },
  {
    title: 'Sony WH-1000XM4 Headphones',
    description: 'Industry-leading noise canceling overhead headphones with Mic for phone-call, 30 hours battery life, and Quick Charge. Features touch sensor controls and speak-to-chat function.',
    price: 348.00,
    category: 'Electronics',
    stock: 22,
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=600',
    ],
    rating: 4.6,
    numReviews: 1,
    reviews: [
      {
        name: 'David Lee',
        rating: 5,
        comment: 'Best noise-cancelling headphones I have ever owned. Super comfortable.',
        user: new mongoose.Types.ObjectId(),
      }
    ]
  },
  {
    title: 'Ergonomic Office Chair',
    description: 'Adjustable high-back mesh chair with lumbar support, 3D armrests, and tilt function. Designed for long hours of home office working comfort.',
    price: 229.50,
    category: 'Home Decor',
    stock: 8,
    images: [
      'https://images.unsplash.com/photo-1505797149-43b0069ec26b?auto=format&fit=crop&q=80&w=600',
    ],
    rating: 4.2,
    numReviews: 0,
    reviews: []
  },
  {
    title: 'Minimalist Leather Wallet',
    description: 'Handcrafted genuine top-grain leather wallet with RFID blocking technology. Slim bi-fold design containing 6 card slots and a cash compartment.',
    price: 45.00,
    category: 'Accessories',
    stock: 35,
    images: [
      'https://images.unsplash.com/photo-1627124765135-56a3001f2f0c?auto=format&fit=crop&q=80&w=600',
    ],
    rating: 4.5,
    numReviews: 1,
    reviews: [
      {
        name: 'Emma Watson',
        rating: 4,
        comment: 'Smells amazing and fits easily in my front pocket. Premium quality.',
        user: new mongoose.Types.ObjectId(),
      }
    ]
  },
  {
    title: 'Waterproof Canvas Backpack',
    description: 'Vintage styling combined with modern durability. Holds up to a 15.6-inch laptop with multiple storage pockets and padded shoulder straps.',
    price: 74.99,
    category: 'Accessories',
    stock: 25,
    images: [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=600',
    ],
    rating: 4.4,
    numReviews: 0,
    reviews: []
  },
  {
    title: 'Stainless Steel Water Bottle',
    description: 'Double-walled vacuum insulated bottle keeping beverages cold for 24 hours or hot for 12 hours. Sleek sweat-proof matte finish, 32 oz capacity.',
    price: 24.95,
    category: 'Sports',
    stock: 50,
    images: [
      'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&q=80&w=600',
    ],
    rating: 4.7,
    numReviews: 0,
    reviews: []
  },
  {
    title: 'Mechanical Gaming Keyboard',
    description: 'Tenkeyless layout mechanical keyboard featuring customizable RGB backlighting and tactile brown switches. Detachable USB-C cable for portability.',
    price: 119.00,
    category: 'Electronics',
    stock: 12,
    images: [
      'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&q=80&w=600',
    ],
    rating: 4.5,
    numReviews: 1,
    reviews: [
      {
        name: 'Logan Paul',
        rating: 4,
        comment: 'Great feedback on keys, very satisfying to type on.',
        user: new mongoose.Types.ObjectId(),
      }
    ]
  },
  {
    title: 'Ceramic Coffee Mug Set',
    description: 'Set of 4 artisan-glazed stoneware mugs. 14 oz capacity, microwave and dishwasher safe. Perfect for hot beverages like coffee, tea, and hot chocolate.',
    price: 34.99,
    category: 'Home Decor',
    stock: 18,
    images: [
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=600',
    ],
    rating: 4.3,
    numReviews: 0,
    reviews: []
  },
];

const importData = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cartx';
    console.log(`Connecting to database at ${mongoUri}...`);
    await mongoose.connect(mongoUri);

    console.log('Clearing old collections...');
    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();
    await Cart.deleteMany();

    console.log('Seeding users...');
    const createdUsers = await User.create(users);

    const adminUser = createdUsers[0]._id;
    const customerUser = createdUsers[1]._id;

    console.log('Seeding products...');
    const sampleProducts = products.map((product) => {
      // Bind review mock users to our seeded customer
      const reviews = product.reviews.map((rev) => ({
        ...rev,
        user: customerUser,
      }));
      return { ...product, reviews };
    });

    await Product.insertMany(sampleProducts);

    console.log('Seeding empty carts...');
    await Cart.create({ userId: customerUser, items: [] });
    await Cart.create({ userId: adminUser, items: [] });

    console.log('Data Imported Successfully!');
    process.exit(0);
  } catch (error) {
    console.error(`Error importing data: ${error.message}`);
    process.exit(1);
  }
};

importData();
