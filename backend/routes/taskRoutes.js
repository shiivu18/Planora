
const express = require("express");
const router = express.Router();

const {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask,
    updateTaskStatus,
    getMyTasks
} = require("../controllers/taskController");

const protect = require("../middleware/authMiddleware");

// Create a new task
router.post("/", protect, createTask);

// Get all tasks for a project
router.get("/", protect, getTasks);

// Get tasks assigned to logged-in user
// Keep this BEFORE /:id
router.get("/my-tasks", protect, getMyTasks);

// Get a single task by ID
router.get("/:id", protect, getTaskById);

// Update a task
router.put("/:id", protect, updateTask);

// Delete a task
router.delete("/:id", protect, deleteTask);

// Update task status
router.patch("/:id/status", protect, updateTaskStatus);

module.exports = router;
