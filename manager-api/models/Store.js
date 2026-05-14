const mongoose = require('mongoose');

const storeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true }, // ex: minha-loja
  logo: { type: String },
  primaryColor: { type: String, default: '#5c2d91' },
  ownerEmail: { type: String, required: true },
  status: { type: String, enum: ['active', 'suspended', 'trial'], default: 'active' },
  plan: { type: String, enum: ['basic', 'pro', 'enterprise'], default: 'basic' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Store', storeSchema);
