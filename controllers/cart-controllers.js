const Cart = require('../db/models/cart-schema'); // Import Cart model
const Product = require('../db/models/product-schema'); // ✅ Import Product model

// Get Cart for a User
module.exports.getCart = async (req, res) => {
  try {
    const { userId } = req.params;
    const cart = await Cart.findOne({ userId }).populate('items.productId');

    if (!cart) {
      return res.status(404).json({ message: 'Cart not found', error: true });
    }

    res.status(200).json(cart);
  } catch (e) {
    console.log('Error in getCart:', e); // ✅ Better error logging
    res.status(500).json({ message: e.message, error: true });
  }
};

// Create or Update Cart for a User
module.exports.updateCart = async (req, res) => {
  try {
    const { userId } = req.params;
    const { productId, quantity } = req.body;

    let cart = await Cart.findOne({ userId });

    if (!cart) {
      cart = new Cart({
        userId,
        items: [{ productId, quantity }],
        totalPrice: 0,
      });
    } else {
      const existingItemIndex = cart.items.findIndex(
        item => item.productId.toString() === productId
      );

      if (existingItemIndex !== -1) {
        cart.items[existingItemIndex].quantity += quantity;
      } else {
        cart.items.push({ productId, quantity });
      }
    }

    await updateTotalPrice(cart); // ✅ Recalculate total
    await cart.save();

    res
      .status(200)
      .json({ message: 'Cart updated successfully', cart, error: false });
  } catch (e) {
    console.log('Error in updateCart:', e); // ✅ Error log
    res.status(500).json({ message: e.message, error: true });
  }
};

// Remove Item from Cart
module.exports.removeItemFromCart = async (req, res) => {
  try {
    const { userId, productId } = req.params;

    const cart = await Cart.findOne({ userId });

    if (!cart) {
      return res.status(404).json({ message: 'Cart not found', error: true });
    }

    cart.items = cart.items.filter(
      item => item.productId.toString() !== productId
    );
    await updateTotalPrice(cart);
    await cart.save();

    res
      .status(200)
      .json({ message: 'Item removed from cart', cart, error: false });
  } catch (e) {
    console.log('Error in removeItemFromCart:', e); // ✅ Error log
    res.status(500).json({ message: e.message, error: true });
  }
};

// Calculate and Update the Total Price of the Cart
const updateTotalPrice = async cart => {
  let totalPrice = 0;

  for (let item of cart.items) {
    try {
      const product = await Product.findById(item.productId);
      if (product) {
        totalPrice += product.ProductPrice * item.quantity;
      }
    } catch (e) {
      console.log(`Error fetching product ${item.productId}:`, e);
    }
  }

  cart.totalPrice = totalPrice;
};
