require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

// Models
const Store = require('./models/Store');

// Routes
// Listar todas as lojas
app.get('/api/stores', async (req, res) => {
  try {
    const stores = await Store.find().sort({ createdAt: -1 });
    res.json(stores);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Criar nova loja
app.post('/api/stores', async (req, res) => {
  const { name, slug, ownerEmail, primaryColor } = req.body;
  try {
    const newStore = new Store({ name, slug, ownerEmail, primaryColor });
    await newStore.save();
    res.status(201).json(newStore);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Deletar loja
app.delete('/api/stores/:id', async (req, res) => {
  try {
    await Store.findByIdAndDelete(req.params.id);
    res.json({ message: 'Loja removida do sistema' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Gerenciadora conectada ao MongoDB'))
  .catch(err => console.error(err));

const PORT = process.env.PORT || 6000;
app.listen(PORT, () => {
  console.log(`🚀 API Gerenciadora rodando na porta ${PORT}`);
});
