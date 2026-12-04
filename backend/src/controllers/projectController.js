const Project = require("../models/Project");
const Task = require("../models/Task");
const mongoose = require("mongoose");

const getProjects = async function(req, res) {
    try {
        const projects = await Project.find({
            userId: req.user._id
        }).sort({ createdAt: -1 });

        res.status(200).json(projects);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const getProjectById = async function(req, res) {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid project ID"
            });
        }

        const project = await Project.findOne({
            _id: id,
            userId: req.user._id
        });

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        res.status(200).json(project);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const createProject = async function(req, res) {
    try {
        const { name, description, color } = req.body;

        if (!name || !description) {
            return res.status(400).json({
                message: "Name and description are required"
            });
        }

        const existingProject = await Project.findOne({
            userId: req.user._id,
            name: {
                $regex: "^" + name.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$",
                $options: "i"
            }
        });

        if (existingProject) {
            return res.status(409).json({
                message: "Project already exists"
            });
        }

        const project = await Project.create({
            name,
            description,
            color,
            userId: req.user._id
        });

        res.status(201).json(project);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const updateProject = async function(req, res) {
    try {
        const { id } = req.params;
        const { name, description, color } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid project ID"
            });
        }

        const project = await Project.findOne({
            _id: id,
            userId: req.user._id
        });

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        if (!name || !description) {
            return res.status(400).json({
                message: "Name and description are required"
            });
        }

        const existingProject = await Project.findOne({
            _id: { $ne: id },
            userId: req.user._id,
            name: {
                $regex: "^" + name.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$",
                $options: "i"
            }
        });

        if (existingProject) {
            return res.status(409).json({
                message: "Project name already exists"
            });
        }

        project.name = name;
        project.description = description;

        if (color) {
            project.color = color;
        }

        await project.save();

        res.status(200).json(project);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const deleteProject = async function(req, res) {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid project ID"
            });
        }

        const project = await Project.findOneAndDelete({
            _id: id,
            userId: req.user._id
        });

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        await Task.deleteMany({
            projectId: project._id,
            userId: req.user._id
        });

        res.status(200).json({
            message: "Project and its tasks deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    getProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject
};