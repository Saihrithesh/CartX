const express = require('express');
const {
  createOrder,
  getOrders,
  getOrderById,
} = require('../controllers/orderController');
const { updateOrderStatus } = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/admin');

const router = express.Router();

router.use(protect); // Secure all order routes

router.route('/').post(createOrder).get(getOrders);
router.route('/:id').get(getOrderById).put(admin, updateOrderStatus);

module.exports = router;
