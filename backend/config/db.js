const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // --- DEBUGGING LINE ---
    console.log('Attempting to connect with MONGO_URI:', process.env.MONGO_URI);
    // ----------------------

    if (!process.env.MONGO_URI) {
      console.error("Error: MONGO_URI is not defined in environment variables. Please check your .env file and dotenv.config() call.");
      process.exit(1);
    }

    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;