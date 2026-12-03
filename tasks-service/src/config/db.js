// Import mongoose package
const mongoose = require("mongoose");

// Function to connect with MongoDB
const connectDB = async () => {
  try {
    // Establish connection with MongoDB
    await mongoose.connect(process.env.MONGO_URI);

    // Display success message
    console.log("MongoDB connected successfully");
  } catch (error) {
    // Display connection error
    console.error("MongoDB connection failed:", error.message);

    // Throw error if connection fails
    throw error;
  }
};

// Export connection function
module.exports = { connectDB };
