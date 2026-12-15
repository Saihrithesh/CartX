const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');

// @desc    Get Admin dashboard analytics
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getDashboardStats = async (req, res, next) => {
  try {
    // 1. Total Orders & Revenue/Sales
    const ordersStats = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalSales: { $sum: '$totalAmount' },
          totalOrders: { $sum: 1 },
        },
      },
    ]);

    const totalSales = ordersStats.length > 0 ? ordersStats[0].totalSales : 0;
    const totalOrders = ordersStats.length > 0 ? ordersStats[0].totalOrders : 0;

    // 2. Active Users count
    const totalUsers = await User.countDocuments({ role: 'customer' });

    // 3. Top Products by quantity sold
    const topProducts = await Order.aggregate([
      { $unwind: '$products' },
      {
        $group: {
          _id: '$products.product',
          title: { $first: '$products.title' },
          image: { $first: '$products.image' },
          price: { $first: '$products.price' },
          qtySold: { $sum: '$products.quantity' },
          revenue: { $sum: { $multiply: ['$products.price', '$products.quantity'] } },
        },
      },
      { $sort: { qtySold: -1 } },
      { $limit: 5 },
    ]);

    // 4. Monthly Sales trends (last 6 months)
    const monthlySales = await Order.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          sales: { $sum: '$totalAmount' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 6 },
    ]);

    // Map monthly sales to friendly names
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ];

    const chartData = monthlySales.map((item) => {
      const monthIndex = item._id.month - 1;
      return {
        month: `${months[monthIndex]} ${item._id.year}`,
        sales: item.sales,
        orders: item.orders,
      };
    });

    // Provide default fallback data for charting if empty
    const finalChartData = chartData.length > 0 ? chartData : [
      { month: 'Jan', sales: 0, orders: 0 },
      { month: 'Feb', sales: 0, orders: 0 },
      { month: 'Mar', sales: 0, orders: 0 },
      { month: 'Apr', sales: 0, orders: 0 },
      { month: 'May', sales: 0, orders: 0 },
      { month: 'Jun', sales: 0, orders: 0 },
    ];

    res.json({
      totalSales: Math.round(totalSales * 100) / 100,
      totalOrders,
      totalUsers,
      topProducts,
      monthlySales: finalChartData,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders (admin only)
// @route   GET /api/admin/orders
// @access  Private/Admin
const getOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({})
      .sort({ createdAt: -1 })
      .populate('userId', 'name email');

    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// @desc    Update order delivery status
// @route   PUT /api/orders/:id
// @access  Private/Admin
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

    if (!status || !validStatuses.includes(status)) {
      res.status(400);
      throw new Error('Please provide a valid status: Pending, Processing, Shipped, Delivered, Cancelled');
    }

    const order = await Order.findById(req.params.id);

    if (order) {
      order.status = status;
      
      // Auto-update paymentStatus to Paid if delivered
      if (status === 'Delivered') {
        order.paymentStatus = 'Paid';
      }

      // Restore stock if cancelled
      if (status === 'Cancelled' && order.status !== 'Cancelled') {
        for (const item of order.products) {
          await Product.findByIdAndUpdate(item.product, {
            $inc: { stock: item.quantity },
          });
        }
      }

      const updatedOrder = await order.save();
      res.json(updatedOrder);
    } else {
      res.status(404);
      throw new Error('Order not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users (admin only)
// @route   GET /api/admin/users
// @access  Private/Admin
const getUsers = async (req, res, next) => {
  try {
    const users = await User.find({}).sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getOrders,
  updateOrderStatus,
  getUsers,
};
