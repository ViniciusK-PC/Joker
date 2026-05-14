const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Conectado ao MongoDB!');

    // Tentar deletar um admin antigo se existir para evitar conflitos
    await User.deleteOne({ email: 'admin@admin.com' });

    // Criar o novo admin
    const admin = new User({
      name: 'Admin Master',
      email: 'admin@admin.com',
      password: 'admin', // Senha fácil, vai ser encriptada pelo model
      isAdmin: true
    });

    await admin.save();
    console.log('--------------------------------------------------');
    console.log('✅ USUÁRIO ADMIN CRIADO COM SUCESSO!');
    console.log('E-mail: admin@admin.com');
    console.log('Senha:  admin');
    console.log('--------------------------------------------------');
    process.exit(0);
  } catch (err) {
    console.error('Erro:', err);
    process.exit(1);
  }
}

createAdmin();
