const Project = require("../models/Project");
const Task = require("../models/Task");
const mongoose = require("mongoose");

const getAllProjects = async function(req, res) {
    try {
        const projects = await Project.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: projects.length,
            projects: projects
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getProjectById = async function(req, res) {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID"
            });
        }

        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        res.status(200).json({
            success: true,
            project: project
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const createProject = async function(req, res) {
    try {
        const { name, description, color } = req.body;

        const existingProject = await Project.findOne({
            name: { $regex: new RegExp("^" + name.trim() + "$", "i") }
        });

        if (existingProject) {
            return res.status(409).json({
                success: false,
                message: "A project with this name already exists"
            });
        }

        const project = await Project.create({
            name,
            description,
            color
        });

        res.status(201).json({
            success: true,
            message: "Project created successfully",
            project: project
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const updateProject = async function(req, res) {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID"
            });
        }

        const { name, description, color } = req.body;

        const existingProject = await Project.findOne({
            name: { $regex: new RegExp("^" + name.trim() + "$", "i") },
            _id: { $ne: req.params.id }
        });

        if (existingProject) {
            return res.status(409).json({
                success: false,
                message: "Another project already uses this name"
            });
        }

        const project = await Project.findByIdAndUpdate(
            req.params.id,
            {
                name,
                description,
                color
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Project updated successfully",
            project: project
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const deleteProject = async function(req, res) {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID"
            });
        }

        const project = await Project.findByIdAndDelete(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        await Task.deleteMany({
            projectId: project._id
        });

        res.status(200).json({
            success: true,
            message: "Project and its related tasks deleted successfully",
            project: project
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getAllProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject
};