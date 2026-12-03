// Import the task repository module
// This layer is responsible for interacting with the database
const taskRepository = require('../repositories/taskRepository');

// Allowed status values for a task
const STATUSES = ['TODO', 'IN_PROGRESS', 'DONE'];

// Allowed priority values for a task
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];


// ==========================================
// GET ALL TASKS
// ==========================================
exports.getTasks = async (req, res) => {
  try {
    // Fetch all tasks
    // If status query parameter is provided,
    // repository will return filtered results
    const tasks = await taskRepository.findAll(req.query.status);

    // Send tasks as JSON response
    res.json(tasks);
  } catch (error) {
    // Return server error if anything fails
    res.status(500).json({ message: error.message });
  }
};


// ==========================================
// GET TASK BY ID
// ==========================================
exports.getTask = async (req, res) => {
  try {
    // Get task using id from URL parameter
    const task = await taskRepository.findById(req.params.id);

    // If task does not exist, return 404
    if (!task) {
      return res.status(404).json({
        message: 'Task not found'
      });
    }

    // Return task details
    res.json(task);
  } catch (error) {
    // Return server error
    res.status(500).json({
      message: error.message
    });
  }
};


// ==========================================
// CREATE NEW TASK
// ==========================================
exports.createTask = async (req, res) => {
  try {

    // Extract values from request body
    const { title, description, status, priority } = req.body;

    // Validate title
    if (!title || !title.trim()) {
      return res.status(400).json({
        message: 'Title is required'
      });
    }

    // Create task object
    const task = await taskRepository.create({

      // Remove unnecessary spaces
      title: title.trim(),

      // Use empty string if description is missing
      description: description || '',

      // Use provided status if valid
      // otherwise default to TODO
      status: STATUSES.includes(status)
        ? status
        : 'TODO',

      // Use provided priority if valid
      // otherwise default to MEDIUM
      priority: PRIORITIES.includes(priority)
        ? priority
        : 'MEDIUM'
    });

    // Return created task with 201 status
    res.status(201).json(task);

  } catch (error) {

    // Return server error
    res.status(500).json({
      message: error.message
    });
  }
};


// ==========================================
// UPDATE EXISTING TASK
// ==========================================
exports.updateTask = async (req, res) => {
  try {

    // Check whether task exists
    const task = await taskRepository.findById(req.params.id);

    // Return 404 if task not found
    if (!task) {
      return res.status(404).json({
        message: 'Task not found'
      });
    }

    // Extract updated values from request body
    const { title, description, status, priority } = req.body;

    // Validate title
    if (!title || !title.trim()) {
      return res.status(400).json({
        message: 'Title is required'
      });
    }

    // Validate status value
    if (status && !STATUSES.includes(status)) {
      return res.status(400).json({
        message: 'Invalid status'
      });
    }

    // Validate priority value
    if (priority && !PRIORITIES.includes(priority)) {
      return res.status(400).json({
        message: 'Invalid priority'
      });
    }

    // Update task in database
    const updated = await taskRepository.update(task.id, {

      // Update title after trimming spaces
      title: title.trim(),

      // Update description if provided
      // otherwise keep existing value
      description:
        description !== undefined
          ? description
          : task.description,

      // Update status if provided
      // otherwise retain old status
      status: status || task.status,

      // Update priority if provided
      // otherwise retain old priority
      priority: priority || task.priority
    });

    // Return updated task
    res.json(updated);

  } catch (error) {

    // Return server error
    res.status(500).json({
      message: error.message
    });
  }
};


// ==========================================
// DELETE TASK
// ==========================================
exports.deleteTask = async (req, res) => {
  try {

    // Find task using id
    const task = await taskRepository.findById(req.params.id);

    // Return 404 if task is not found
    if (!task) {
      return res.status(404).json({
        message: 'Task not found'
      });
    }

    // Delete task from database
    await taskRepository.remove(task.id);

    // Return success response
    res.json({
      message: 'Deleted'
    });

  } catch (error) {

    // Return server error
    res.status(500).json({
      message: error.message
    });
  }
};