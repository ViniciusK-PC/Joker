require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');
const User = require('./models/User');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('🌱 Conectado para Seeding...');

    // Limpar dados existentes
    await Product.deleteMany({});
    await User.deleteMany({});

    // Criar Admin
    const admin = new User({
      name: 'Admin Master',
      email: 'admin@admin.com',
      password: 'admin123',
      isAdmin: true
    });
    await admin.save();
    console.log('✅ Admin criado: admin@admin.com / admin123');

    // Criar Produtos Iniciais
    const products = [
      {
        name: "Conjunto Moletinho Calça e Blusa Masculino",
        brand: "GENKAN BRAND",
        priceOriginal: 349.99,
        pricePix: 149.21,
        discount: 57,
        image: "https://images.unsplash.com/photo-1556906781-9a412961c28c?w=300&h=300&fit=crop",
        category: "Moda",
        freeShipping: true,
        description: "Conjunto confortável para o dia a dia."
      },
      {
        name: "Tênis Nike Reserve T-500 Masculino",
        brand: "Nike",
        priceOriginal: 499.99,
        pricePix: 249.90,
        discount: 50,
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=300&fit=crop",
        category: "Calçados",
        freeShipping: true,
        description: "Tênis clássico da Nike."
      }
    ];

    await Product.insertMany(products);
    console.log('✅ Produtos iniciais inseridos!');

    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedData();
