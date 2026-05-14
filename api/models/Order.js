const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  products: [{
    id: String,
    name: String,
    price: Number,
    quantity: Number,
    selectedSize: String,
    selectedColor: String,
    image: String
  }],
  total: { type: Number, required: true },
  billingType: { type: String, enum: ['PIX', 'BOLETO', 'CREDIT_CARD'], required: true },
  status: { type: String, enum: ['PENDING', 'PAID', 'CANCELLED'], default: 'PENDING' },
  receipt: { type: String }, // URL da imagem do comprovante
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', orderSchema);
