const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  brand: { type: String, required: true },
  description: { type: String },
  priceOriginal: { type: Number, required: true },
  pricePix: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  installment: { type: String },
  rating: { type: Number, default: 5 },
  reviews: { type: Number, default: 0 },
  image: { type: String, required: true },
  freeShipping: { type: Boolean, default: false },
  category: { type: String, required: true },
  stock: { type: Number, default: 10 },
  isFeatured: { type: Boolean, default: false },
  isNew: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Product', productSchema);
