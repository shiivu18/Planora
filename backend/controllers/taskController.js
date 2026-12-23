
const Task = require("../models/Task");
const Project = require("../models/Project");

// Helper: Check whether the user owns the project
const isProjectOwner = (project, userId) => {
    return project.owner.toString() === userId.toString();
};

// Helper: Find a project the user can access
const findAccessibleProject = async (projectId, userId) => {
    return await Project.findOne({
        _id: projectId,
        $or: [
            { owner: userId },
            { members: userId }
        ]
    });
};

// CREATE TASK - OWNER ONLY
const createTask = async (req, res) => {
    try {
        const {
            title,
            description,
            projectId,
            priority,
            dueDate,
            assignedTo
        } = req.body;

        if (!title || !title.trim() || !projectId) {
            return res.status(400).json({
                message: "Task title and project ID are required"
            });
        }

        const project = await findAccessibleProject(
            projectId,
            req.user.userId
        );

        if (!project) {
            return res.status(404).json({
                message: "Project not found or you are not a member"
            });
        }

        // Only the project owner can create tasks
        if (!isProjectOwner(project, req.user.userId)) {
            return res.status(403).json({
                message: "Only the project owner can create tasks"
            });
        }

        // Validate assigned user
        if (
            assignedTo &&
            !project.members.some(
                member => member.toString() === assignedTo.toString()
            ) &&
            project.owner.toString() !== assignedTo.toString()
        ) {
            return res.status(400).json({
                message: "Assigned user must belong to this project"
            });
        }

        const task = await Task.create({
            title: title.trim(),
            description,
            projectId,
            assignedTo: assignedTo || null,
            createdBy: req.user.userId,
            priority: priority || "medium",
            dueDate: dueDate || null
        });

        res.status(201).json({
            message: "Task created successfully",
            task
        });

    } catch (error) {
        console.error("Create Task Error:", error);

        res.status(500).json({
            message: "Server error while creating task"
        });
    }
};


// GET ALL PROJECT TASKS - OWNER AND MEMBERS
const getTasks = async (req, res) => {
    try {
        const { projectId } = req.query;

        if (!projectId) {
            return res.status(400).json({
                message: "Project ID is required"
            });
        }

        const project = await findAccessibleProject(
            projectId,
            req.user.userId
        );

        if (!project) {
            return res.status(404).json({
                message: "Project not found or you are not a member"
            });
        }

        const tasks = await Task.find({ projectId })
            .populate("assignedTo", "name email")
            .populate("createdBy", "name email");

        res.status(200).json({
            count: tasks.length,
            tasks
        });

    } catch (error) {
        console.error("Get Tasks Error:", error);

        res.status(500).json({
            message: "Server error while fetching tasks"
        });
    }
};


// GET SINGLE TASK - OWNER AND MEMBERS
const getTaskById = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id)
            .populate("assignedTo", "name email")
            .populate("createdBy", "name email");

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        const project = await findAccessibleProject(
            task.projectId,
            req.user.userId
        );

        if (!project) {
            return res.status(403).json({
                message: "You are not authorized to view this task"
            });
        }

        res.status(200).json({ task });

    } catch (error) {
        console.error("Get Task Error:", error);

        res.status(500).json({
            message: "Server error while fetching task"
        });
    }
};


// UPDATE TASK DETAILS - OWNER ONLY
const updateTask = async (req, res) => {
    try {
        const {
            title,
            description,
            priority,
            dueDate,
            assignedTo
        } = req.body;

        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        const project = await findAccessibleProject(
            task.projectId,
            req.user.userId
        );

        if (!project) {
            return res.status(403).json({
                message: "You are not authorized to update this task"
            });
        }

        // Only owner can edit task details
        if (!isProjectOwner(project, req.user.userId)) {
            return res.status(403).json({
                message: "Only the project owner can edit tasks"
            });
        }

        if (title !== undefined) {
            if (!title.trim()) {
                return res.status(400).json({
                    message: "Task title cannot be empty"
                });
            }

            task.title = title.trim();
        }

        if (description !== undefined) {
            task.description = description;
        }

        if (priority !== undefined) {
            if (!["low", "medium", "high"].includes(priority)) {
                return res.status(400).json({
                    message: "Invalid priority"
                });
            }

            task.priority = priority;
        }

        if (dueDate !== undefined) {
            task.dueDate = dueDate || null;
        }

        if (assignedTo !== undefined) {
            if (
                assignedTo &&
                !project.members.some(
                    member => member.toString() === assignedTo.toString()
                ) &&
                project.owner.toString() !== assignedTo.toString()
            ) {
                return res.status(400).json({
                    message: "Assigned user must belong to this project"
                });
            }

            task.assignedTo = assignedTo || null;
        }

        await task.save();

        res.status(200).json({
            message: "Task updated successfully",
            task
        });

    } catch (error) {
        console.error("Update Task Error:", error);

        res.status(500).json({
            message: "Server error while updating task"
        });
    }
};


// DELETE TASK - OWNER ONLY

const deleteTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        const project = await findAccessibleProject(
            task.projectId,
            req.user.userId
        );

        if (!project) {
            return res.status(403).json({
                message: "You are not authorized to delete this task"
            });
        }

        // Only project owner can delete tasks
        if (!isProjectOwner(project, req.user.userId)) {
            return res.status(403).json({
                message: "Only the project owner can delete tasks"
            });
        }

        await Task.findByIdAndDelete(req.params.id);

        res.status(200).json({
            message: "Task deleted successfully"
        });

    } catch (error) {
        console.error("Delete Task Error:", error);

        res.status(500).json({
            message: "Server error while deleting task"
        });
    }
};


// GET MY ASSIGNED TASKS
const getMyTasks = async (req, res) => {
    try {
        const userId = req.user.userId;

        // Find projects where the user is owner or member
        const projects = await Project.find({
            $or: [
                { owner: userId },
                { members: userId }
            ]
        }).select("_id name");

        const projectIds = projects.map(project => project._id);

        // Find only tasks assigned to the logged-in user
        const tasks = await Task.find({
            projectId: { $in: projectIds },
            assignedTo: userId
        })
            .populate("projectId", "name")
            .populate("assignedTo", "name email")
            .populate("createdBy", "name email")
            .sort({ dueDate: 1 });

        res.status(200).json({
            count: tasks.length,
            tasks
        });

    } catch (error) {
        console.error("Get My Tasks Error:", error);

        res.status(500).json({
            message: "Server error while fetching your assigned tasks"
        });
    }
};



// UPDATE TASK STATUS - OWNER OR ASSIGNED MEMBER
const updateTaskStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "todo",
            "in_progress",
            "review",
            "done"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid task status"
            });
        }

        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        const project = await findAccessibleProject(
            task.projectId,
            req.user.userId
        );

        if (!project) {
            return res.status(403).json({
                message: "You are not authorized to update this task"
            });
        }

        const isOwner = isProjectOwner(project, req.user.userId);

        const isAssignedMember =
            task.assignedTo &&
            task.assignedTo.toString() === req.user.userId.toString();

        // Owner can update every task.
        // Member can update only their assigned task.
        if (!isOwner && !isAssignedMember) {
            return res.status(403).json({
                message: "You can only update the status of tasks assigned to you"
            });
        }

        task.status = status;

        await task.save();

        res.status(200).json({
            message: "Task status updated successfully",
            task
        });

    } catch (error) {
        console.error("Update Task Status Error:", error);

        res.status(500).json({
            message: "Server error while updating task status"
        });
    }
};


module.exports = {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask,
    updateTaskStatus,
    getMyTasks
};