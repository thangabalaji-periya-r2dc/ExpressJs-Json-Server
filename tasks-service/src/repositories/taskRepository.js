// Import the db object from config/db.js
// db is an Axios instance used for making API calls to json-server
const { db } = require('../config/db');


// Helper function to get the current timestamp
// Returns date and time in ISO format
// Example: 2026-11-30T05:30:00.000Z
const now = () => new Date().toISOString();


// ==========================================
// GET ALL TASKS
// ==========================================
exports.findAll = async () => {
  const { data } = await db.get('/tasks');
  return data;
};


// ==========================================
// GET TASK BY ID
// ==========================================
exports.findById = async (id) => {

  try {

    // Get task using the provided id
    const { data } = await db.get(`/tasks/${id}`);

    // Return task data
    return data;

  } catch (error) {

    // If task is not found,
    // json-server returns 404
    if (
      error.response &&
      error.response.status === 404
    ) {
      return null;
    }

    // Throw any other error
    throw error;
  }
};


// ==========================================
// CREATE TASK
// ==========================================
exports.create = async (task) => {

  // Send POST request to create a task
  const { data } = await db.post('/tasks', {

    // Copy incoming task properties
    ...task,

    // Add creation timestamp
    createdAt: now(),

    // Add update timestamp
    updatedAt: now()
  });

  // Return created task
  return data;
};


// ==========================================
// UPDATE TASK
// ==========================================
exports.update = async (id, changes) => {

  // Send PATCH request
  // Only provided fields will be updated
  const { data } = await db.patch(`/tasks/${id}`, {

    // Copy fields to update
    ...changes,

    // Update modification timestamp
    updatedAt: now()
  });

  // Return updated task
  return data;
};


// ==========================================
// DELETE TASK
// ==========================================
exports.remove = async (id) => {

  // Delete task using its id
  await db.delete(`/tasks/${id}`);
};