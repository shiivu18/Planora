
const Project = require("../models/Project");
const Task = require("../models/Task");

const getDashboardStats = async (req, res) => {
    try {
        const userId = req.user.userId;

        // Find projects owned by the logged-in user
        const ownedProjects = await Project.find({
            owner: userId
        }).select("_id");

        // Find projects where the user is a member
        const memberProjects = await Project.find({
            members: userId,
            owner: { $ne: userId }
        }).select("_id");

        const ownedProjectIds = ownedProjects.map(
            project => project._id
        );

        const memberProjectIds = memberProjects.map(
            project => project._id
        );

        // Owners see every task in their projects.
        // Members see only tasks assigned to them in joined projects.
        const taskFilter = {
            $or: [
                {
                    projectId: { $in: ownedProjectIds }
                },
                {
                    projectId: { $in: memberProjectIds },
                    assignedTo: userId
                }
            ]
        };

        // Calculate statistics
        const totalTasks = await Task.countDocuments(taskFilter);

        const todoTasks = await Task.countDocuments({
            ...taskFilter,
            status: "todo"
        });

        const inProgressTasks = await Task.countDocuments({
            ...taskFilter,
            status: "in_progress"
        });

        const reviewTasks = await Task.countDocuments({
            ...taskFilter,
            status: "review"
        });

        const completedTasks = await Task.countDocuments({
            ...taskFilter,
            status: "done"
        });

        const overdueTasks = await Task.countDocuments({
            ...taskFilter,
            dueDate: { $lt: new Date() },
            status: { $ne: "done" }
        });

        res.status(200).json({
            totalProjects:
                ownedProjects.length + memberProjects.length,

            ownedProjects: ownedProjects.length,
            memberProjects: memberProjects.length,

            totalTasks,
            todoTasks,
            inProgressTasks,
            reviewTasks,
            completedTasks,
            overdueTasks
        });

    } catch (error) {
        console.error("Dashboard Stats Error:", error);

        res.status(500).json({
            message: "Server error while fetching dashboard statistics"
        });
    }
};

module.exports = {
    getDashboardStats
};
