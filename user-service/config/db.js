const mongoose = require('mongoose');

const connectDB = async () => {
    const uri = process.env.MONGO_URI || 'mongodb://mongo:27017/userdb';
    try {
        await mongoose.connect(uri);
        console.log('MongoDB connected successfully');
    } catch (error) {
        console.log('MongoDB connected failed:', error);
        process.exit(1);
    }
}

module.exports = connectDB;