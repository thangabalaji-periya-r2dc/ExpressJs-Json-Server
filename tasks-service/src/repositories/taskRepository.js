// Import Task model from models folder
// Task model uses Mongoose to communicate with MongoDB
const Task = require("../models/Task");

// Helper function to convert MongoDB document into plain JavaScript object
// Includes id property for compatibility with existing controller
const formatTask = (task) => {
  if (!task) {
    return null;
  }

  return task.toObject({
    virtuals: true,
  });
};

// ==========================================
// GET ALL TASKS
// ==========================================
exports.findAll = async () => {
  // Retrieve all tasks from MongoDB
  const tasks = await Task.find();

  // Return task data
  return tasks.map(formatTask);
};

// ==========================================
// GET TASK BY ID
// ==========================================
exports.findById = async (id) => {
  try {
    // Get task using the provided MongoDB ObjectId
    const task = await Task.findById(id);

    // Return task data
    return formatTask(task);
  } catch (error) {
    // If the provided ID is invalid, return null
    if (error.name === "CastError") {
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
  // Create a new task document in MongoDB
  const newTask = await Task.create({
    // Copy incoming task properties
    ...task,

    // createdAt and updatedAt are automatically managed
    // by Mongoose timestamps
  });

  // Return created task
  return formatTask(newTask);
};

// ==========================================
// UPDATE TASK
// ==========================================
exports.update = async (id, changes) => {
  // Update existing task in MongoDB
  const updatedTask = await Task.findByIdAndUpdate(
    id,

    // Update only the fields provided by the controller
    changes,

    {
      // Return updated document
      new: true,

      // Apply schema validation
      runValidators: true,
    },
  );

  // Return updated task
  return formatTask(updatedTask);
};

// ==========================================
// DELETE TASK
// ==========================================
exports.remove = async (id) => {
  // Delete task using its MongoDB ObjectId
  await Task.findByIdAndDelete(id);
};
