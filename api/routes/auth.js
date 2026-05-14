const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const multer = require('multer');
const path = require('path');
const bcrypt = require('bcryptjs');

// Configuração do Multer para Upload de Imagens do Avatar
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, 'avatar_' + Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// Register Admin (Primeiro registro manual ou via ferramenta)
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: 'Usuário já existe' });

    user = new User({ name, email, password });
    await user.save();

    const token = jwt.sign({ id: user._id, isAdmin: user.isAdmin }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Login Admin
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Credenciais inválidas' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(400).json({ message: 'Credenciais inválidas' });

    const token = jwt.sign({ id: user._id, isAdmin: user.isAdmin }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

const userAuth = require('../middleware/userAuth');

// Obter usuário atual
router.get('/me', userAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'Usuário não encontrado' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Erro no servidor' });
  }
});

// Atualizar usuário atual (Perfil, Senha, Pagamento, Avatar)
router.put('/me', userAuth, (req, res, next) => {
  if (req.headers['content-type']?.includes('multipart/form-data')) {
    return upload.single('avatar')(req, res, next);
  }
  next();
}, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'Usuário não encontrado' });

    const { name, email, password, paymentMethods } = req.body;

    if (name) user.name = name;
    if (email) user.email = email;
    if (password) {
      // O hook 'pre save' fará o hash automaticamente se alterado
      user.password = password; 
    }
    
    // Process paymentMethods
    if (paymentMethods) {
      // Se enviado como string JSON via FormData
      try {
        const parsed = typeof paymentMethods === 'string' ? JSON.parse(paymentMethods) : paymentMethods;
        user.paymentMethods = parsed;
      } catch (e) {
        // ignora se n for valido
      }
    }

    if (req.file) {
      user.avatar = `/uploads/${req.file.filename}`;
    }

    await user.save();
    
    // Retorna o user sem a senha
    const updatedUser = await User.findById(req.user.id).select('-password');
    res.json(updatedUser);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
