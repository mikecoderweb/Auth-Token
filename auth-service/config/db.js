const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/auth_demo';
  await mongoose.connect(uri);
  console.log('[db] MongoDB ga ulanildi:', uri);
}

module.exports = connectDB;
