const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://mongo:27017/productdb';
  try {
    await mongoose.connect(uri);
    console.log('Product service connected to MongoDB');
  } catch (err) {
    console.error('Product service MongoDB connection error:', err);
    process.exit(1);
  }
};

module.exports = connectDB;
