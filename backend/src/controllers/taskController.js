const Task = require("../models/Task");
const Project = require("../models/Project");
const mongoose = require("mongoose");

const getTasks = async function(req, res) {
    try {
        const tasks = await Task.find({
            userId: req.user._id
        }).sort({ createdAt: -1 });

        res.status(200).json(tasks);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const getTaskById = async function(req, res) {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        const task = await Task.findOne({
            _id: id,
            userId: req.user._id
        });

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json(task);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const createTask = async function(req, res) {
    try {
        const {
            name,
            category,
            priority,
            dueDate,
            projectId
        } = req.body;

        if (!name || !category || !priority || !dueDate || !projectId) {
            return res.status(400).json({
                message: "Please provide all required task details"
            });
        }

        if (!mongoose.isValidObjectId(projectId)) {
            return res.status(400).json({
                message: "Invalid project ID"
            });
        }

        const project = await Project.findOne({
            _id: projectId,
            userId: req.user._id
        });

        if (!project) {
            return res.status(404).json({
                message: "Project not found or access denied"
            });
        }

        const task = await Task.create({
            name,
            category,
            priority,
            dueDate,
            projectId,
            userId: req.user._id
        });

        res.status(201).json(task);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const updateTask = async function(req, res) {
    try {
        const { id } = req.params;

        const {
            name,
            category,
            priority,
            dueDate,
            projectId,
            completed
        } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        if (!name || !category || !priority || !dueDate || !projectId) {
            return res.status(400).json({
                message: "Please provide all required task details"
            });
        }

        if (!mongoose.isValidObjectId(projectId)) {
            return res.status(400).json({
                message: "Invalid project ID"
            });
        }

        const task = await Task.findOne({
            _id: id,
            userId: req.user._id
        });

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        const project = await Project.findOne({
            _id: projectId,
            userId: req.user._id
        });

        if (!project) {
            return res.status(404).json({
                message: "Project not found or access denied"
            });
        }

        task.name = name;
        task.category = category;
        task.priority = priority;
        task.dueDate = dueDate;
        task.projectId = projectId;

        if (typeof completed === "boolean") {
            task.completed = completed;
        }

        await task.save();

        res.status(200).json(task);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const deleteTask = async function(req, res) {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        const task = await Task.findOneAndDelete({
            _id: id,
            userId: req.user._id
        });

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json({
            message: "Task deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    getTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask
};