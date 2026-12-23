
const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema({

    // Project name
    name: {
        type: String,
        required: true,
        trim: true
    },

    // Project description
    description: {
        type: String,
        default: ""
    },

    // User who created the project
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    // Users who are members of this project
    members: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }
    ],

    // Project creation date
    createdAt: {
        type: Date,
        default: Date.now
    }

});

const Project = mongoose.model("Project", projectSchema);

module.exports = Project;
