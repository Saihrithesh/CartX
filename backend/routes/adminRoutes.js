const express = require('express');
const {
  getDashboardStats,
  getOrders,
  getUsers,
} = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/admin');

const router = express.Router();

router.use(protect, admin); // Secure all admin routes

router.get('/dashboard', getDashboardStats);
router.get('/orders', getOrders);
router.get('/users', getUsers);

module.exports = router;
