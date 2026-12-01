// Import Express framework
// Express is used to create REST APIs and handle HTTP requests
const express = require('express');

// Import CORS middleware
// CORS allows frontend applications hosted on different domains/ports
// to access this backend API
const cors = require('cors');


// Import task routes
// Contains all task-related endpoints (GET, POST, PUT, DELETE)
const taskRoutes = require('./routes/taskRoutes');


// Create Express application instance
const app = express();


// ==========================================
// MIDDLEWARES
// ==========================================

// Enable Cross-Origin Resource Sharing (CORS)
// Only requests from the CLIENT_URL are allowed
// Example:
// CLIENT_URL=http://localhost:3000
app.use(
  cors({
    origin: process.env.CLIENT_URL
  })
);


// Parse incoming JSON requests
// Converts request body JSON into JavaScript object
//
// Example:
// Request Body:
// {
//   "title": "Learn Node.js"
// }
//
// Access using:
// req.body.title
app.use(express.json());


// ==========================================
// ROUTES
// ==========================================

// Register task routes
//
// Base Route:
// /api/tasks
//
// Examples:
//
// GET    /api/tasks
// GET    /api/tasks/1
// POST   /api/tasks
// PUT    /api/tasks/1
// DELETE /api/tasks/1
//
app.use('/api/tasks', taskRoutes);


// Export app instance
// Used by server.js to start the application
module.exports = app;