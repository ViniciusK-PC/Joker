const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const userAuth = require('../middleware/userAuth');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, 'receipt-' + Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// Criar novo pedido (Manual)
router.post('/', userAuth, async (req, res) => {
  const { products, billingType, total } = req.body;
  
  try {
    const order = new Order({
      user: req.user.id,
      products,
      billingType,
      total,
      status: 'PENDING'
    });
    
    await order.save();
    res.status(201).json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Upload do comprovante
router.post('/:id/receipt', userAuth, upload.single('receipt'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Nenhum comprovante enviado' });
    
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Pedido não encontrado' });
    
    order.receipt = `/uploads/${req.file.filename}`;
    await order.save();
    
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Listar pedidos do usuário logado
router.get('/me', userAuth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Atualizar status do pedido (Admin)
router.put('/:id/status', async (req, res) => {
  const { status } = req.body;
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Pedido não encontrado' });
    
    order.status = status;
    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Listar todos os pedidos (Admin)
router.get('/', async (req, res) => {
  try {
    const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
