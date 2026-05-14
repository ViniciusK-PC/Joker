const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const multer = require('multer');
const path = require('path');
const auth = require('../middleware/auth');

// ... (storage and upload config remains the same)

// Configuração do Multer para Upload de Imagens
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// Middleware de validação
const validateProduct = (req, res, next) => {
  const { name, brand, pricePix, category, stock } = req.body;
  const errors = [];
  const isPost = req.method === 'POST';

  // Se for POST, os campos são obrigatórios.
  // Se for PUT, só validamos se o campo foi enviado no corpo da requisição.

  if (isPost || name !== undefined) {
    if (!name || String(name).trim().length < 3) {
      errors.push("O nome deve ter pelo menos 3 caracteres.");
    }
  }

  if (isPost || brand !== undefined) {
    if (!brand || String(brand).trim().length < 2) {
      errors.push("A marca é obrigatória (mín. 2 caracteres).");
    }
  }

  if (isPost || pricePix !== undefined) {
    const price = Number(pricePix);
    if (isNaN(price) || price <= 0) {
      errors.push("O preço deve ser um valor positivo.");
    }
  }

  if (isPost || category !== undefined) {
    if (!category) {
      errors.push("A categoria é obrigatória.");
    }
  }

  if (stock !== undefined) {
    if (Number(stock) < 0) {
      errors.push("O estoque não pode ser negativo.");
    }
  }

  if (errors.length > 0) {
    console.log('--- ERRO DE VALIDAÇÃO ---');
    console.log('Método:', req.method);
    console.log('Body:', req.body);
    console.log('Erros:', errors);
    return res.status(400).json({ message: "ERRO_ZXP_123 | " + errors.join(" | ") });
  }
  next();
};

// GET all products
router.get('/', async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single product
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Produto não encontrado' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// CREATE product
router.post('/', auth, upload.single('image'), validateProduct, async (req, res) => {
  const { name, brand, description, priceOriginal, pricePix, discount, installment, freeShipping, category, stock, isFeatured, isNew } = req.body;

  const imageUrl = req.file ? `/uploads/${req.file.filename}` : req.body.image;

  const product = new Product({
    name,
    brand,
    description,
    priceOriginal: Number(priceOriginal),
    pricePix: Number(pricePix),
    discount: Number(discount || 0),
    installment,
    freeShipping: String(freeShipping) === 'true',
    category,
    stock: Number(stock || 0),
    isFeatured: String(isFeatured) === 'true',
    isNew: String(isNew) === 'true',
    image: imageUrl
  });

  try {
    const newProduct = await product.save();
    res.status(201).json(newProduct);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// UPDATE product
router.put('/:id', auth, (req, res, next) => {
  if (req.headers['content-type']?.includes('multipart/form-data')) {
    return upload.single('image')(req, res, next);
  }
  next();
}, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Produto não encontrado' });

    const updates = { ...req.body };
    delete updates._id;
    delete updates.__v;
    console.log('Updates recebidos (limpos):', updates);

    // Converte tipos se vierem como string (comum em FormData)
    if (updates.priceOriginal) updates.priceOriginal = Number(updates.priceOriginal);
    if (updates.pricePix) updates.pricePix = Number(updates.pricePix);
    if (updates.discount) updates.discount = Number(updates.discount);
    if (updates.stock !== undefined) updates.stock = Number(updates.stock);
    if (updates.freeShipping !== undefined) updates.freeShipping = String(updates.freeShipping) === 'true' || updates.freeShipping === true;
    if (updates.isFeatured !== undefined) updates.isFeatured = String(updates.isFeatured) === 'true' || updates.isFeatured === true;
    if (updates.isNew !== undefined) updates.isNew = String(updates.isNew) === 'true' || updates.isNew === true;

    if (req.file) {
      updates.image = `/uploads/${req.file.filename}`;
    }

    Object.assign(product, updates);
    const updatedProduct = await product.save();
    res.json(updatedProduct);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE product
router.delete('/:id', auth, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Produto não encontrado' });

    await product.deleteOne();
    res.json({ message: 'Produto removido com sucesso' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
