
const Project = require("../models/Project");
const User = require("../models/User");

// Create a new project
const createProject = async (req, res) => {
    try {
        const { name, description } = req.body;

        // Validate project name
        if (!name || !name.trim()) {
            return res.status(400).json({
                message: "Project name is required"
            });
        }

        // Create project
        const project = await Project.create({
            name: name.trim(),
            description,
            owner: req.user.userId,
            members: [req.user.userId]
        });

        res.status(201).json({
            message: "Project created successfully",
            project
        });

    } catch (error) {
        console.error("Create Project Error:", error);

        res.status(500).json({
            message: "Server error while creating project"
        });
    }
};
// Get all projects belonging to the logged-in user
const getProjects = async (req, res) => {
    try {
        const projects = await Project.find({
            $or: [
                { owner: req.user.userId },
                { members: req.user.userId }
            ]
        })
        .populate("owner", "name email")
        .populate("members", "name email");

        res.status(200).json({
            count: projects.length,
            projects
        });

    } catch (error) {
        console.error("Get Projects Error:", error);

        res.status(500).json({
            message: "Server error while fetching projects"
        });
    }
};



// Get a single project by ID
const getProjectById = async (req, res) => {
    try {
        const project = await Project.findOne({
            _id: req.params.id,
            $or: [
                { owner: req.user.userId },
                { members: req.user.userId }
            ]
        })
        .populate("owner", "name email")
        .populate("members", "name email");

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        res.status(200).json({
            project
        });

    } catch (error) {
        console.error("Get Project Error:", error);

        // Handle an invalid MongoDB ObjectId
        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid project ID"
            });
        }

        res.status(500).json({
            message: "Server error while fetching project"
        });
    }
};
// Update an existing project
const updateProject = async (req, res) => {
    try {
        const { name, description } = req.body;

        // Find project owned by logged-in user
        const project = await Project.findOne({
            _id: req.params.id,
            owner: req.user.userId
        });

        if (!project) {
            return res.status(404).json({
                message: "Project not found or you are not the owner"
            });
        }

        // Update project name
        if (name !== undefined) {
            if (!name.trim()) {
                return res.status(400).json({
                    message: "Project name cannot be empty"
                });
            }

            project.name = name.trim();
        }

        // Update description
        if (description !== undefined) {
            project.description = description;
        }

        await project.save();

        res.status(200).json({
            message: "Project updated successfully",
            project
        });

    } catch (error) {
        console.error("Update Project Error:", error);

        res.status(500).json({
            message: "Server error while updating project"
        });
    }
};

// Delete a project
const deleteProject = async (req, res) => {
    try {
        // Find project owned by logged-in user
        const project = await Project.findOne({
            _id: req.params.id,
            owner: req.user.userId
        });

        if (!project) {
            return res.status(404).json({
                message: "Project not found or you are not the owner"
            });
        }

        // Delete the project
        await Project.findByIdAndDelete(req.params.id);

        res.status(200).json({
            message: "Project deleted successfully"
        });

    } catch (error) {
        console.error("Delete Project Error:", error);

        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid project ID"
            });
        }

        res.status(500).json({
            message: "Server error while deleting project"
        });
    }
};



 // Add a member to a project
const addProjectMember = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email || !email.trim()) {
            return res.status(400).json({
                message: "Member email is required"
            });
        }

        // Only the project owner can add members
        const project = await Project.findOne({
            _id: req.params.id,
            owner: req.user.userId
        });

        if (!project) {
            return res.status(404).json({
                message: "Project not found or you are not the owner"
            });
        }

        // Find the registered user
        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(404).json({
                message: "User is not registered"
            });
        }

        // Prevent duplicate members
        if (project.members.some(
            member => member.toString() === user._id.toString()
        )) {
            return res.status(409).json({
                message: "User is already a project member"
            });
        }

        // Add member
        project.members.push(user._id);

        await project.save();

        res.status(200).json({
            message: "Member added successfully",
            project
        });

    } catch (error) {
        console.error("Add Member Error:", error);

        res.status(500).json({
            message: "Server error while adding member"
        });
    }
};

// Remove a member from a project
const removeProjectMember = async (req, res) => {
    try {
        const { memberId } = req.params;

        // Only the project owner can remove members
        const project = await Project.findOne({
            _id: req.params.id,
            owner: req.user.userId
        });

        if (!project) {
            return res.status(404).json({
                message: "Project not found or you are not the owner"
            });
        }

        // Prevent removing the project owner
        if (memberId === project.owner.toString()) {
            return res.status(400).json({
                message: "Project owner cannot be removed"
            });
        }

        // Check whether the user is a project member
        const isMember = project.members.some(
            member => member.toString() === memberId
        );

        if (!isMember) {
            return res.status(404).json({
                message: "User is not a project member"
            });
        }

        // Remove the member
        project.members = project.members.filter(
            member => member.toString() !== memberId
        );

        await project.save();

        res.status(200).json({
            message: "Project member removed successfully",
            project
        });

    } catch (error) {
        console.error("Remove Member Error:", error);

        res.status(500).json({
            message: "Server error while removing member"
        });
    }
};


module.exports = {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject,
    addProjectMember,
    removeProjectMember
};