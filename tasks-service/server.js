// Load environment variables from .env file
// Makes variables like PORT, DB_URL, CLIENT_URL available
require('dotenv').config();

// Import Express application configured in src/app.js
const app = require('./src/app');

// Import database connection function
const { connectDB } = require('./src/config/db');


// ==========================================
// START SERVER FUNCTION
// ==========================================
const startServer = async () => {
  try {

    // Check connection to json-server before starting API
    await connectDB();

    // Start Express server on the configured port
    app.listen(process.env.PORT, () => {

      // Print success message when server starts
      console.log(
        `tasks-service running on ${process.env.PORT}`
      );

    });

  } catch (error) {

    // Print connection/startup errors
    console.error(error);

    // Exit application with failure code
    process.exit(1);
  }
};


// Call the startup function
startServer();