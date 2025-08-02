const express = require('express');
const { checkToken } = require('../middlewares'); // Auth middleware
const {
  getCart,
  updateCart,
  removeItemFromCart,
} = require('../controllers/cart-controllers');

const router = express.Router();

// ✅ Get cart for a user
router.get('/:userId', checkToken(['USER', 'ADMIN']), getCart);

// ✅ Add/update item in cart
router.patch('/:userId', checkToken(['USER', 'ADMIN']), updateCart);

// ✅ Remove item from cart
router.delete(
  '/:userId/:productId',
  checkToken(['USER', 'ADMIN']),
  removeItemFromCart
);

module.exports = router;
