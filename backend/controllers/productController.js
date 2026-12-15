const Product = require('../models/Product');

// @desc    Fetch all products with pagination, search, filter, sort
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res, next) => {
  try {
    const pageSize = Number(req.query.pageSize) || 8;
    const page = Number(req.query.page) || 1;

    // Search query
    const keyword = req.query.keyword
      ? {
          title: {
            $regex: req.query.keyword,
            $options: 'i',
          },
        }
      : {};

    // Filter by Category
    const category = req.query.category ? { category: req.query.category } : {};

    // Filter by Price range
    let priceFilter = {};
    if (req.query.minPrice || req.query.maxPrice) {
      priceFilter.price = {};
      if (req.query.minPrice) priceFilter.price.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) priceFilter.price.$lte = Number(req.query.maxPrice);
    }

    // Filter by Rating
    const ratingFilter = req.query.rating
      ? { rating: { $gte: Number(req.query.rating) } }
      : {};

    // Filter by Availability (in stock)
    const availabilityFilter = req.query.inStock === 'true'
      ? { stock: { $gt: 0 } }
      : {};

    // Merge queries
    const query = {
      ...keyword,
      ...category,
      ...priceFilter,
      ...ratingFilter,
      ...availabilityFilter,
    };

    // Sorting
    let sortOption = {};
    if (req.query.sortBy === 'priceLow') {
      sortOption = { price: 1 };
    } else if (req.query.sortBy === 'priceHigh') {
      sortOption = { price: -1 };
    } else if (req.query.sortBy === 'newest') {
      sortOption = { createdAt: -1 };
    } else if (req.query.sortBy === 'topRated') {
      sortOption = { rating: -1 };
    } else {
      sortOption = { createdAt: -1 }; // Default: Newest first
    }

    const count = await Product.countDocuments(query);
    const products = await Product.find(query)
      .sort(sortOption)
      .limit(pageSize)
      .skip(pageSize * (page - 1));

    res.json({
      products,
      page,
      pages: Math.ceil(count / pageSize),
      totalProducts: count,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Fetch single product by ID (including related products)
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      // Find 4 related products in same category (excluding current product)
      const relatedProducts = await Product.find({
        category: product.category,
        _id: { $ne: product._id },
      }).limit(4);

      res.json({
        product,
        relatedProducts,
      });
    } else {
      res.status(404);
      throw new Error('Product not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
const createProduct = async (req, res, next) => {
  try {
    const { title, description, price, category, stock, images } = req.body;

    if (!title || !description || price === undefined || !category || stock === undefined) {
      res.status(400);
      throw new Error('Please fill in all product fields');
    }

    const product = new Product({
      title,
      description,
      price,
      category,
      stock,
      images: images || [],
    });

    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = async (req, res, next) => {
  try {
    const { title, description, price, category, stock, images } = req.body;

    const product = await Product.findById(req.params.id);

    if (product) {
      product.title = title !== undefined ? title : product.title;
      product.description = description !== undefined ? description : product.description;
      product.price = price !== undefined ? price : product.price;
      product.category = category !== undefined ? category : product.category;
      product.stock = stock !== undefined ? stock : product.stock;
      if (images) product.images = images;

      const updatedProduct = await product.save();
      res.json(updatedProduct);
    } else {
      res.status(404);
      throw new Error('Product not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      await Product.deleteOne({ _id: req.params.id });
      res.json({ message: 'Product deleted successfully' });
    } else {
      res.status(404);
      throw new Error('Product not found');
    }
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
