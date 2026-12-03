// Import mongoose
const mongoose = require("mongoose");

// Define Task schema
const taskSchema = new mongoose.Schema(
  {
    // Task title
    title: {
      type: String,
      required: true,
      trim: true,
    },

    // Task description
    description: {
      type: String,
      default: "",
    },

    // Task status
    status: {
      type: String,
      enum: ["TODO", "IN_PROGRESS", "DONE"],
      default: "TODO",
    },

    // Task priority
    priority: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH"],
      default: "MEDIUM",
    },
  },
  {
    // Automatically generate createdAt and updatedAt
    timestamps: true,
  },
);

// Create and export Task model
module.exports = mongoose.model("Task", taskSchema);
