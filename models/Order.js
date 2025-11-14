const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const OrderSchema = new Schema({
  userId: Number, // telegram user id
  items: [{ productId: Schema.Types.ObjectId, title: String, qty: Number, price: Number }],
  total: Number,
  address: String,
  phone: String,
  method: { type: String, enum: ['cash','stripe','telegram_pay'], default: 'stripe'},
  status: { type: String, default: 'قيد المراجعة' },
  createdAt: { type: Date, default: Date.now },
  telegramChatId: Number,
  stripePaymentIntentId: String
});

module.exports = mongoose.model('Order', OrderSchema);
