// Import Express framework
const express = require('express');

// Create a router object
// Router helps define API routes separately from app.js
const router = express.Router();


// Import task controller
// Controller contains the business logic for handling requests
const taskController = require('../controllers/taskController');


// ==========================================
// GET ALL TASKS
// ==========================================
// Endpoint: GET /tasks
// Returns all tasks
router.get('/', taskController.getTasks);


// ==========================================
// GET TASK BY ID
// ==========================================
// Endpoint: GET /tasks/:id
// Example: GET /tasks/1
// Returns a specific task based on id
router.get('/:id', taskController.getTask);


// ==========================================
// CREATE TASK
// ==========================================
// Endpoint: POST /tasks
// Creates a new task
router.post('/', taskController.createTask);


// ==========================================
// UPDATE TASK
// ==========================================
// Endpoint: PUT /tasks/:id
// Example: PUT /tasks/1
// Updates an existing task
router.put('/:id', taskController.updateTask);


// ==========================================
// DELETE TASK
// ==========================================
// Endpoint: DELETE /tasks/:id
// Example: DELETE /tasks/1
// Deletes a task based on id
router.delete('/:id', taskController.deleteTask);


// Export router so it can be used in app.js
module.exports = router;