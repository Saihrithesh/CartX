const express = require('express');
const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
} = require('../controllers/cartController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect); // Secure all cart routes

router.route('/').get(getCart);
router.route('/add').post(addToCart);
router.route('/update').put(updateCartItem);
router.route('/remove/:productId').delete(removeFromCart);

module.exports = router;
