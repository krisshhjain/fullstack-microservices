const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  products: [{ productId: String, quantity: Number }],
  total: { type: Number, required: true },
  status: { type: String, enum: ['created','processing','completed'], default: 'created' }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
