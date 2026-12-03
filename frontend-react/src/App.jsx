
import { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar.jsx";
import StatCard from "./components/StatCard.jsx";
import ProjectCard from "./components/ProjectCard.jsx";

import {
    getProjects,
    createProject,
    deleteProject,
    getTasks,
    createTask,
    updateTask,
    deleteTask
} from "./services/api.js";

function App() {
    const [projects, setProjects] = useState([]);
    const [tasks, setTasks] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const [showProjectModal, setShowProjectModal] = useState(false);
    const [showTaskForm, setShowTaskForm] = useState(false);

    const [projectName, setProjectName] = useState("");
    const [projectDescription, setProjectDescription] = useState("");
    const [projectColor, setProjectColor] = useState("lilac");

    const [taskName, setTaskName] = useState("");
    const [taskCategory, setTaskCategory] = useState("Development");
    const [taskPriority, setTaskPriority] = useState("Medium");
    const [taskDueDate, setTaskDueDate] = useState("");
    const [taskProject, setTaskProject] = useState("");

    const [editingTaskId, setEditingTaskId] = useState(null);

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [priorityFilter, setPriorityFilter] = useState("all");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [sortFilter, setSortFilter] = useState("newest");
    const [selectedProject, setSelectedProject] = useState("all");

    useEffect(function() {
        loadDashboard();
    }, []);

    async function loadDashboard() {
        try {
            setLoading(true);
            setError("");

            const results = await Promise.all([
                getProjects(),
                getTasks()
            ]);

            const projectData = results[0].projects.map(function(project) {
                return {
                    ...project,
                    id: project._id
                };
            });

            const taskData = results[1].tasks.map(function(task) {
                return {
                    ...task,
                    id: task._id,
                    projectId: task.projectId?._id || task.projectId,
                    dueDate: task.dueDate
                        ? new Date(task.dueDate).toISOString().split("T")[0]
                        : ""
                };
            });

            setProjects(projectData);
            setTasks(taskData);
        } catch (error) {
            setError(error.message || "Unable to load dashboard data.");
        } finally {
            setLoading(false);
        }
    }

    const totalTasks = tasks.length;

    const completedTasks = tasks.filter(function(task) {
        return task.completed;
    }).length;

    const pendingTasks = totalTasks - completedTasks;

    const filteredTasks = tasks
        .filter(function(task) {
            const matchesSearch = task.name
                .toLowerCase()
                .includes(searchTerm.toLowerCase());

            const matchesStatus =
                statusFilter === "all" ||
                (statusFilter === "completed" && task.completed) ||
                (statusFilter === "pending" && !task.completed);

            const matchesPriority =
                priorityFilter === "all" ||
                task.priority === priorityFilter;

            const matchesCategory =
                categoryFilter === "all" ||
                task.category === categoryFilter;

            const matchesProject =
                selectedProject === "all" ||
                String(task.projectId) === selectedProject;

            return (
                matchesSearch &&
                matchesStatus &&
                matchesPriority &&
                matchesCategory &&
                matchesProject
            );
        })
        .sort(function(a, b) {
            if (sortFilter === "newest") {
                return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
            }

            if (sortFilter === "oldest") {
                return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
            }

            if (sortFilter === "dueDate") {
                return (a.dueDate || "9999-12-31").localeCompare(
                    b.dueDate || "9999-12-31"
                );
            }

            if (sortFilter === "priority") {
                const priorityOrder = {
                    High: 1,
                    Medium: 2,
                    Low: 3
                };

                return priorityOrder[a.priority] - priorityOrder[b.priority];
            }

            return 0;
        });

    async function handleCreateProject(event) {
        event.preventDefault();

        const name = projectName.trim();
        const description = projectDescription.trim();

        if (!name || !description) {
            alert("Please enter a project name and description.");
            return;
        }

        const duplicate = projects.some(function(project) {
            return project.name.toLowerCase() === name.toLowerCase();
        });

        if (duplicate) {
            alert("A project with this name already exists.");
            return;
        }

        try {
            setSaving(true);

            const response = await createProject({
                name: name,
                description: description,
                color: projectColor
            });

            const newProject = {
                ...response.project,
                id: response.project._id
            };

            setProjects(function(previousProjects) {
                return [...previousProjects, newProject];
            });

            setProjectName("");
            setProjectDescription("");
            setProjectColor("lilac");
            setShowProjectModal(false);
        } catch (error) {
            alert(error.message);
        } finally {
            setSaving(false);
        }
    }

    async function handleDeleteProject(id) {
        const confirmed = window.confirm(
            "Delete this project and all its tasks?"
        );

        if (!confirmed) {
            return;
        }

        try {
            setSaving(true);

            await deleteProject(id);

            setProjects(function(previousProjects) {
                return previousProjects.filter(function(project) {
                    return project.id !== id;
                });
            });

            setTasks(function(previousTasks) {
                return previousTasks.filter(function(task) {
                    return task.projectId !== id;
                });
            });

            if (editingTaskId !== null) {
                const editingTask = tasks.find(function(task) {
                    return task.id === editingTaskId;
                });

                if (editingTask && editingTask.projectId === id) {
                    resetTaskForm();
                }
            }
        } catch (error) {
            alert(error.message);
        } finally {
            setSaving(false);
        }
    }

    function resetTaskForm() {
        setTaskName("");
        setTaskCategory("Development");
        setTaskPriority("Medium");
        setTaskDueDate("");
        setTaskProject(projects.length > 0 ? String(projects[0].id) : "");
        setEditingTaskId(null);
        setShowTaskForm(false);
    }

    async function handleTaskSubmit(event) {
        event.preventDefault();

        const name = taskName.trim();
        const projectId = taskProject;

        if (!name || !taskDueDate || !projectId) {
            alert("Please fill in all task fields.");
            return;
        }

        const [year, month, day] = taskDueDate.split("-").map(Number);
        const selectedDate = new Date(year, month - 1, day);

        if (
            selectedDate.getFullYear() !== year ||
            selectedDate.getMonth() !== month - 1 ||
            selectedDate.getDate() !== day
        ) {
            alert("Please enter a valid due date.");
            return;
        }

        const projectExists = projects.some(function(project) {
            return String(project.id) === String(projectId);
        });

        if (!projectExists) {
            alert("Please select a valid project.");
            return;
        }

        const taskData = {
            name: name,
            category: taskCategory,
            priority: taskPriority,
            dueDate: taskDueDate,
            projectId: projectId,
            completed: editingTaskId !== null
                ? tasks.find(function(task) {
                    return task.id === editingTaskId;
                }).completed
                : false
        };

        try {
            setSaving(true);

            if (editingTaskId !== null) {
                const response = await updateTask(editingTaskId, taskData);

                const updatedTask = {
                    ...response.task,
                    id: response.task._id,
                    projectId: response.task.projectId?._id || response.task.projectId,
                    dueDate: new Date(response.task.dueDate)
                        .toISOString()
                        .split("T")[0]
                };

                setTasks(function(previousTasks) {
                    return previousTasks.map(function(task) {
                        return task.id === editingTaskId
                            ? updatedTask
                            : task;
                    });
                });
            } else {
                const response = await createTask(taskData);

                const newTask = {
                    ...response.task,
                    id: response.task._id,
                    projectId: response.task.projectId?._id || response.task.projectId,
                    dueDate: new Date(response.task.dueDate)
                        .toISOString()
                        .split("T")[0]
                };

                setTasks(function(previousTasks) {
                    return [...previousTasks, newTask];
                });
            }

            resetTaskForm();
        } catch (error) {
            alert(error.message);
        } finally {
            setSaving(false);
        }
    }

    function handleEditTask(task) {
        setEditingTaskId(task.id);
        setTaskName(task.name);
        setTaskCategory(task.category);
        setTaskPriority(task.priority);
        setTaskDueDate(task.dueDate);
        setTaskProject(String(task.projectId));
        setShowTaskForm(true);

        document.getElementById("task-management").scrollIntoView({
            behavior: "smooth"
        });
    }

    async function handleDeleteTask(id) {
        const confirmed = window.confirm("Delete this task?");

        if (!confirmed) {
            return;
        }

        try {
            setSaving(true);

            await deleteTask(id);

            setTasks(function(previousTasks) {
                return previousTasks.filter(function(task) {
                    return task.id !== id;
                });
            });

            if (editingTaskId === id) {
                resetTaskForm();
            }
        } catch (error) {
            alert(error.message);
        } finally {
            setSaving(false);
        }
    }

    async function handleToggleTask(id) {
        const task = tasks.find(function(item) {
            return item.id === id;
        });

        if (!task) {
            return;
        }

        try {
            const updatedData = {
                name: task.name,
                category: task.category,
                priority: task.priority,
                dueDate: task.dueDate,
                projectId: task.projectId,
                completed: !task.completed
            };

            const response = await updateTask(id, updatedData);

            const updatedTask = {
                ...response.task,
                id: response.task._id,
                projectId: response.task.projectId?._id || response.task.projectId,
                dueDate: new Date(response.task.dueDate)
                    .toISOString()
                    .split("T")[0]
            };

            setTasks(function(previousTasks) {
                return previousTasks.map(function(item) {
                    return item.id === id ? updatedTask : item;
                });
            });
        } catch (error) {
            alert(error.message);
        }
    }

    function getProjectTaskCount(projectId) {
        return tasks.filter(function(task) {
            return String(task.projectId) === String(projectId);
        }).length;
    }

    function getProjectCompletedCount(projectId) {
        return tasks.filter(function(task) {
            return (
                String(task.projectId) === String(projectId) &&
                task.completed
            );
        }).length;
    }

    function formatDate(dateString) {
        if (!dateString) {
            return "No due date";
        }

        return new Date(dateString + "T00:00:00").toLocaleDateString(
            "en-IN",
            {
                day: "numeric",
                month: "short",
                year: "numeric"
            }
        );
    }

    if (loading) {
        return (
            <div className="app-layout">
                <Sidebar />
                <main className="main-content">
                    <div className="no-projects">
                        <h3>Loading DevFlow...</h3>
                        <p>Connecting to your workspace.</p>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="app-layout">
            <Sidebar />

            <main className="main-content" id="dashboard">
                <header className="topbar">
                    <div>
                        <p className="topbar-label">MY WORKSPACE</p>
                        <h3>Dashboard</h3>
                    </div>

                    <div className="topbar-avatar">U</div>
                </header>

                <section className="welcome-section">
                    <div>
                        <p className="welcome-label">YOUR PRODUCTIVITY SPACE</p>
                        <h1>Let's make things happen.</h1>
                        <p>Plan your work, track your progress and stay focused.</p>
                    </div>

                    <div className="welcome-decoration">✦</div>
                </section>

                {error && (
                    <div className="no-projects">
                        <h3>Unable to load your workspace</h3>
                        <p>{error}</p>
                        <button
                            className="create-button"
                            onClick={loadDashboard}
                        >
                            Try Again
                        </button>
                    </div>
                )}

                <section className="stats-grid">
                    <StatCard
                        title="Total Tasks"
                        value={totalTasks}
                        icon="▤"
                        color="stat-lilac"
                    />

                    <StatCard
                        title="Completed"
                        value={completedTasks}
                        icon="✓"
                        color="stat-mint"
                    />

                    <StatCard
                        title="Pending"
                        value={pendingTasks}
                        icon="◷"
                        color="stat-peach"
                    />
                </section>

                <section className="projects-section" id="projects">
                    <div className="section-heading">
                        <div>
                            <p className="section-label">YOUR WORK</p>
                            <h2>Recent Projects</h2>
                        </div>

                        <button
                            className="create-button"
                            onClick={function() {
                                setShowProjectModal(true);
                            }}
                        >
                            + New Project
                        </button>
                    </div>

                    <div className="projects-grid">
                        {projects.map(function(project) {
                            const projectTotal = getProjectTaskCount(project.id);
                            const projectCompleted = getProjectCompletedCount(project.id);

                            const progress = projectTotal === 0
                                ? 0
                                : Math.round(projectCompleted / projectTotal * 100);

                            return (
                                <div className="project-card-wrapper" key={project.id}>
                                    <ProjectCard
                                        name={project.name}
                                        description={project.description}
                                        progress={progress}
                                        color={project.color}
                                        tasks={projectTotal}
                                    />

                                    <button
                                        className="remove-project-button"
                                        disabled={saving}
                                        onClick={function() {
                                            handleDeleteProject(project.id);
                                        }}
                                    >
                                        Delete project
                                    </button>
                                </div>
                            );
                        })}
                    </div>

                    {projects.length === 0 && (
                        <div className="no-projects">
                            <h3>No projects yet</h3>
                            <p>Create your first project to get started.</p>
                        </div>
                    )}
                </section>

                <section className="task-management" id="task-management">
                    <div className="section-heading">
                        <div>
                            <p className="section-label">STAY ON TRACK</p>
                            <h2>My Tasks</h2>
                        </div>

                        <button
                            className="create-button"
                            onClick={function() {
                                if (projects.length === 0) {
                                    alert("Create a project first.");
                                    return;
                                }

                                setShowTaskForm(!showTaskForm);
                                setTaskProject(String(projects[0].id));
                                setEditingTaskId(null);
                                setTaskName("");
                                setTaskCategory("Development");
                                setTaskPriority("Medium");
                                setTaskDueDate("");
                            }}
                        >
                            + Add Task
                        </button>
                    </div>

                    {showTaskForm && (
                        <form className="task-form" onSubmit={handleTaskSubmit}>
                            <h3>{editingTaskId !== null ? "Edit Task" : "Create New Task"}</h3>

                            <label htmlFor="taskName">Task name</label>
                            <input
                                id="taskName"
                                type="text"
                                placeholder="What needs to be done?"
                                value={taskName}
                                onChange={function(event) {
                                    setTaskName(event.target.value);
                                }}
                            />

                            <div className="task-form-grid">
                                <div>
                                    <label htmlFor="taskCategory">Category</label>
                                    <select
                                        id="taskCategory"
                                        value={taskCategory}
                                        onChange={function(event) {
                                            setTaskCategory(event.target.value);
                                        }}
                                    >
                                        <option value="Development">Development</option>
                                        <option value="Design">Design</option>
                                        <option value="Research">Research</option>
                                        <option value="Planning">Planning</option>
                                    </select>
                                </div>

                                <div>
                                    <label htmlFor="taskPriority">Priority</label>
                                    <select
                                        id="taskPriority"
                                        value={taskPriority}
                                        onChange={function(event) {
                                            setTaskPriority(event.target.value);
                                        }}
                                    >
                                        <option value="High">High</option>
                                        <option value="Medium">Medium</option>
                                        <option value="Low">Low</option>
                                    </select>
                                </div>

                                <div>
                                    <label htmlFor="taskDueDate">Due date</label>
                                    <input
                                        id="taskDueDate"
                                        type="date"
                                        value={taskDueDate}
                                        onChange={function(event) {
                                            setTaskDueDate(event.target.value);
                                        }}
                                    />
                                </div>

                                <div>
                                    <label htmlFor="taskProject">Project</label>
                                    <select
                                        id="taskProject"
                                        value={taskProject}
                                        onChange={function(event) {
                                            setTaskProject(event.target.value);
                                        }}
                                    >
                                        {projects.map(function(project) {
                                            return (
                                                <option key={project.id} value={project.id}>
                                                    {project.name}
                                                </option>
                                            );
                                        })}
                                    </select>
                                </div>
                            </div>

                            <div className="task-form-actions">
                                <button
                                    type="button"
                                    className="cancel-button"
                                    onClick={resetTaskForm}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="create-button"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingTaskId !== null
                                            ? "Save Changes"
                                            : "Add Task"}
                                </button>
                            </div>
                        </form>
                    )}

                    <div className="task-filters">
                        <input
                            type="text"
                            placeholder="Search tasks..."
                            value={searchTerm}
                            onChange={function(event) {
                                setSearchTerm(event.target.value);
                            }}
                        />

                        <select
                            value={statusFilter}
                            onChange={function(event) {
                                setStatusFilter(event.target.value);
                            }}
                        >
                            <option value="all">All Status</option>
                            <option value="pending">Pending</option>
                            <option value="completed">Completed</option>
                        </select>

                        <select
                            value={priorityFilter}
                            onChange={function(event) {
                                setPriorityFilter(event.target.value);
                            }}
                        >
                            <option value="all">All Priorities</option>
                            <option value="High">High</option>
                            <option value="Medium">Medium</option>
                            <option value="Low">Low</option>
                        </select>

                        <select
                            value={categoryFilter}
                            onChange={function(event) {
                                setCategoryFilter(event.target.value);
                            }}
                        >
                            <option value="all">All Categories</option>
                            <option value="Development">Development</option>
                            <option value="Design">Design</option>
                            <option value="Research">Research</option>
                            <option value="Planning">Planning</option>
                        </select>

                        <select
                            value={selectedProject}
                            onChange={function(event) {
                                setSelectedProject(event.target.value);
                            }}
                        >
                            <option value="all">All Projects</option>
                            {projects.map(function(project) {
                                return (
                                    <option key={project.id} value={String(project.id)}>
                                        {project.name}
                                    </option>
                                );
                            })}
                        </select>

                        <select
                            value={sortFilter}
                            onChange={function(event) {
                                setSortFilter(event.target.value);
                            }}
                        >
                            <option value="newest">Newest First</option>
                            <option value="oldest">Oldest First</option>
                            <option value="dueDate">Due Date</option>
                            <option value="priority">Priority</option>
                        </select>

                        <button
                            type="button"
                            onClick={function() {
                                setSearchTerm("");
                                setStatusFilter("all");
                                setPriorityFilter("all");
                                setCategoryFilter("all");
                                setSortFilter("newest");
                                setSelectedProject("all");
                            }}
                        >
                            Clear Filters
                        </button>
                    </div>

                    <p className="task-results-count">
                        {filteredTasks.length} {filteredTasks.length === 1 ? "task" : "tasks"} found
                    </p>

                    <div className="task-list">
                        {tasks.length === 0 ? (
                            <div className="no-projects">
                                <h3>No tasks yet</h3>
                                <p>Add your first task to get started.</p>
                            </div>
                        ) : filteredTasks.length === 0 ? (
                            <div className="no-projects">
                                <h3>No matching tasks</h3>
                                <p>Try changing your search or filters.</p>
                            </div>
                        ) : (
                            filteredTasks.map(function(task) {
                                const project = projects.find(function(item) {
                                    return String(item.id) === String(task.projectId);
                                });

                                return (
                                    <div
                                        className={`react-task-card ${task.completed ? "task-completed" : ""}`}
                                        key={task.id}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={task.completed}
                                            onChange={function() {
                                                handleToggleTask(task.id);
                                            }}
                                            aria-label="Mark task as completed"
                                        />

                                        <div className="react-task-details">
                                            <h3>{task.name}</h3>

                                            <div className="react-task-meta">
                                                <span>{task.category}</span>
                                                <span className={`react-priority priority-${task.priority.toLowerCase()}`}>
                                                    {task.priority} priority
                                                </span>
                                                <span>Due: {formatDate(task.dueDate)}</span>
                                                <span>{project ? project.name : "Unknown project"}</span>
                                            </div>
                                        </div>

                                        <span className={`react-task-status ${task.completed ? "done" : ""}`}>
                                            {task.completed ? "COMPLETED" : "PENDING"}
                                        </span>

                                        <div className="react-task-actions">
                                            <button
                                                type="button"
                                                onClick={function() {
                                                    handleEditTask(task);
                                                }}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                onClick={function() {
                                                    handleDeleteTask(task.id);
                                                }}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </section>
            </main>

            {showProjectModal && (
                <div
                    className="modal-overlay"
                    onClick={function(event) {
                        if (event.target === event.currentTarget) {
                            setShowProjectModal(false);
                        }
                    }}
                >
                    <div className="project-modal">
                        <div className="modal-heading">
                            <div>
                                <p className="section-label">WORKSPACE</p>
                                <h2>Create a project</h2>
                            </div>

                            <button
                                className="modal-close"
                                type="button"
                                onClick={function() {
                                    setShowProjectModal(false);
                                }}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleCreateProject}>
                            <label htmlFor="projectName">Project name</label>

                            <input
                                id="projectName"
                                type="text"
                                placeholder="e.g. My Portfolio"
                                value={projectName}
                                onChange={function(event) {
                                    setProjectName(event.target.value);
                                }}
                            />

                            <label htmlFor="projectDescription">Description</label>

                            <textarea
                                id="projectDescription"
                                placeholder="What is this project about?"
                                value={projectDescription}
                                onChange={function(event) {
                                    setProjectDescription(event.target.value);
                                }}
                            />

                            <label htmlFor="projectColor">Choose a color</label>

                            <select
                                id="projectColor"
                                value={projectColor}
                                onChange={function(event) {
                                    setProjectColor(event.target.value);
                                }}
                            >
                                <option value="lilac">Lavender</option>
                                <option value="blue">Blue</option>
                                <option value="pink">Pink</option>
                            </select>

                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="cancel-button"
                                    onClick={function() {
                                        setShowProjectModal(false);
                                    }}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="create-button"
                                    disabled={saving}
                                >
                                    {saving ? "Creating..." : "Create Project"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default App;
