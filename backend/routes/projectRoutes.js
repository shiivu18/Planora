const express = require("express");
const router = express.Router();

const {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject,
    addProjectMember,
    removeProjectMember
} = require("../controllers/projectController");

const protect = require("../middleware/authMiddleware");
// Create project
router.post("/", protect, createProject);

// Get all projects
router.get("/", protect, getProjects);

// Get single project
router.get("/:id", protect, getProjectById);
// Update project
router.put("/:id", protect, updateProject);
// Delete project
router.delete("/:id", protect, deleteProject);
// Add a member to a project
router.post("/:id/members", protect, addProjectMember);
// Remove a member from a project
router.delete("/:id/members/:memberId", protect, removeProjectMember);
module.exports = router;