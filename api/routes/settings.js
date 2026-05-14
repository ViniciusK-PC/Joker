const express = require('express');
const router = express.Router();
const Settings = require('../models/Settings');
const auth = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, 'setting-' + Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// GET all settings
router.get('/', async (req, res) => {
  try {
    const settings = await Settings.find();
    const config = {};
    settings.forEach(s => config[s.key] = s.value);
    res.json(config);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// UPDATE or CREATE a setting
router.post('/', auth, async (req, res) => {
  const { key, value } = req.body;
  if (!key) return res.status(400).json({ message: 'Chave obrigatória' });

  try {
    const setting = await Settings.findOneAndUpdate(
      { key },
      { value, updatedAt: Date.now() },
      { upsert: true, returnOriginal: false }
    );
    res.json(setting);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Upload image for a setting (e.g. banner)
router.post('/upload', auth, upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Nenhuma imagem enviada' });
  res.json({ url: `/uploads/${req.file.filename}` });
});

module.exports = router;
