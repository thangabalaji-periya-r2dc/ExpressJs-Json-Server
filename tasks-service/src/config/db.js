// Import axios package to make HTTP requests
const axios = require('axios');

// Create an axios instance for communicating with json-server
const db = axios.create({
  // Read the json-server URL from environment variables
  baseURL: process.env.DB_URL
});

// Function to check whether json-server is reachable
const connectDB = async () => {
  try {
    // Send a GET request to /db endpoint
    // This verifies that json-server is up and running
    await db.get('/tasks');

    // Print success message if connection is successful
    console.log('json-server connected');
  } catch (error) {
    // Print error details if connection fails
    console.error('Failed to connect to json-server:', error.message);

    // Throw a custom error to stop application startup
    throw new Error(`json-server not reachable at ${process.env.DB_URL}`);
  }
};

// Export db instance and connectDB function
// so they can be used in other files
module.exports = { db, connectDB };