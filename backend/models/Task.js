
const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({

    // Task title
    title: {
        type: String,
        required: true,
        trim: true
    },

    // Task description
    description: {
        type: String,
        default: ""
    },

    // Project to which this task belongs
    projectId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Project",
        required: true
    },

    // User assigned to this task
    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    // User who created the task
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    // Task status
    status: {
        type: String,
        enum: ["todo", "in_progress", "review", "done"],
        default: "todo"
    },

    // Task priority
    priority: {
        type: String,
        enum: ["low", "medium", "high"],
        default: "medium"
    },

    // Task deadline
    dueDate: {
        type: Date,
        default: null
    },

    // Task creation date
    createdAt: {
        type: Date,
        default: Date.now
    }

});

const Task = mongoose.model("Task", taskSchema);

module.exports = Task;
