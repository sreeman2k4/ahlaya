

const mongoose = require('mongoose');

const dbConnection = async () => {
  try {
    const dbName = process.env.DB_NAME || 'ahlaya_complaint';
    const mongoURI = process.env.MONGODB_URI || `mongodb://localhost:27017/${dbName}`;
    
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`✅ MongoDB connected successfully to ${dbName}`);
    return true;
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    return false;
  }
};

module.exports = {
  dbConnection
};