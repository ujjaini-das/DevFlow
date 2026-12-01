
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskCategory = document.getElementById("taskCategory");
const taskPriority = document.getElementById("taskPriority");
const taskDueDate = document.getElementById("taskDueDate");
const taskProject = document.getElementById("taskProject");

const taskList = document.getElementById("taskList");

const taskCount = document.getElementById("taskCount");
const completedCount = document.getElementById("completedCount");
const pendingCount = document.getElementById("pendingCount");

const taskSearch = document.getElementById("taskSearch");
const statusFilter = document.getElementById("statusFilter");
const categoryFilter = document.getElementById("categoryFilter");
const sortFilter = document.getElementById("sortFilter");

const visibleTaskCount = document.getElementById("visibleTaskCount");
const clearFiltersButton = document.getElementById("clearFiltersButton");
const submitTaskButton = document.getElementById("submitTaskButton");

const projectsGrid = document.getElementById("projectsGrid");
const projectModal = document.getElementById("projectModal");
const projectForm = document.getElementById("projectForm");

const openProjectModal = document.getElementById("openProjectModal");
const closeProjectModal = document.getElementById("closeProjectModal");

const projectName = document.getElementById("projectName");
const projectDescription = document.getElementById("projectDescription");
const projectColor = document.getElementById("projectColor");

const selectedProjectName = document.getElementById("selectedProjectName");
const selectedProjectDescription = document.getElementById("selectedProjectDescription");
const projectTaskMessage = document.getElementById("projectTaskMessage");
const showAllTasks = document.getElementById("showAllTasks");

const PROJECTS_KEY = "devflow_projects";
const TASKS_KEY = "devflow_tasks";

function loadData(key, defaultValue) {
    try {
        const savedData = localStorage.getItem(key);

        if (savedData === null) {
            return defaultValue;
        }

        const parsedData = JSON.parse(savedData);

        if (!Array.isArray(parsedData)) {
            return defaultValue;
        }

        if (key === PROJECTS_KEY) {
            return parsedData.filter(function(item) {
                return item &&
                    typeof item === "object" &&
                    Number.isFinite(item.id) &&
                    typeof item.name === "string" &&
                    typeof item.color === "string";
            });
        }

        return parsedData.filter(function(item) {
            return item &&
                typeof item === "object" &&
                Number.isFinite(item.id) &&
                typeof item.name === "string" &&
                typeof item.dueDate === "string" &&
                Number.isFinite(item.projectId) &&
                typeof item.completed === "boolean";
        });

    } catch (error) {
        console.error("Unable to load saved data:", error);
        return defaultValue;
    }
}

function saveData() {
    try {
        localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
        localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
        return true;
    } catch (error) {
        console.error("Unable to save data:", error);
        alert("Your data could not be saved. Please check your browser storage.");
        return false;
    }
}

let projects = loadData(PROJECTS_KEY, [
    {
        id: 1,
        name: "DevFlow",
        description: "Our flagship project management application.",
        color: "lilac",
        createdAt: Date.now()
    }
]);

let tasks = loadData(TASKS_KEY, []);

let nextTaskId = tasks.length > 0
    ? Math.max(...tasks.map(task => task.id)) + 1
    : 1;

let nextProjectId = projects.length > 0
    ? Math.max(...projects.map(project => project.id)) + 1
    : 2;

let editingTaskId = null;
let selectedProjectId = null;

saveData();

openProjectModal.addEventListener("click", function() {
    projectModal.classList.add("show");
    projectName.focus();
});

closeProjectModal.addEventListener("click", function() {
    projectModal.classList.remove("show");
});

projectModal.addEventListener("click", function(event) {
    if (event.target === projectModal) {
        projectModal.classList.remove("show");
    }
});

projectForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = projectName.value.trim();
    const description = projectDescription.value.trim();
    const color = projectColor.value;

    if (name === "") {
        alert("Please enter a project name.");
        return;
    }

    const duplicate = projects.some(function(project) {
        return project.name.toLowerCase() === name.toLowerCase();
    });

    if (duplicate) {
        alert("A project with this name already exists.");
        return;
    }

    const newProject = {
        id: nextProjectId,
        name: name,
        description: description,
        color: color,
        createdAt: Date.now()
    };

    projects.push(newProject);
    nextProjectId++;

    saveData();

    projectForm.reset();
    projectModal.classList.remove("show");

    renderProjects();
    updateProjectDropdown();

    selectProject(newProject.id);
});

function renderProjects() {
    projectsGrid.innerHTML = "";

    if (projects.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No projects yet. Create your first project!";
        projectsGrid.appendChild(message);
        return;
    }

    projects.forEach(function(project) {
        const projectTasks = tasks.filter(function(task) {
            return task.projectId === project.id;
        });

        const total = projectTasks.length;

        const completed = projectTasks.filter(function(task) {
            return task.completed;
        }).length;

        const progress = total === 0
            ? 0
            : Math.round((completed / total) * 100);

        const card = document.createElement("div");

        card.classList.add("project-card");
        card.classList.add("project-" + project.color);

        const top = document.createElement("div");
        top.classList.add("project-card-top");

        const icon = document.createElement("span");
        icon.textContent = "✦";
        icon.classList.add("project-emoji");

        const count = document.createElement("span");
        count.classList.add("task-label");
        count.textContent = total + " tasks";

        top.appendChild(icon);
        top.appendChild(count);

        const title = document.createElement("h3");
        title.textContent = project.name;

        const description = document.createElement("p");
        description.classList.add("project-description");
        description.textContent = project.description || "No description added.";

        const progressInfo = document.createElement("div");
        progressInfo.classList.add("project-progress-info");

        const progressText = document.createElement("span");
        progressText.textContent = "Project progress";

        const progressPercent = document.createElement("strong");
        progressPercent.textContent = progress + "%";

        progressInfo.appendChild(progressText);
        progressInfo.appendChild(progressPercent);

        const track = document.createElement("div");
        track.classList.add("project-progress-track");

        const fill = document.createElement("div");
        fill.classList.add("project-progress-fill");
        fill.style.width = progress + "%";

        track.appendChild(fill);

        const actions = document.createElement("div");
        actions.classList.add("project-card-actions");

        const openButton = document.createElement("button");
        openButton.type = "button";
        openButton.classList.add("project-open-button");
        openButton.textContent = "View project";

        openButton.addEventListener("click", function() {
            selectProject(project.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.classList.add("project-delete-button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            deleteProject(project.id);
        });

        actions.appendChild(openButton);
        actions.appendChild(deleteButton);

        card.appendChild(top);
        card.appendChild(title);
        card.appendChild(description);
        card.appendChild(progressInfo);
        card.appendChild(track);
        card.appendChild(actions);

        projectsGrid.appendChild(card);
    });
}

function updateProjectDropdown() {
    taskProject.innerHTML = "";

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Select project";

    taskProject.appendChild(placeholder);

    projects.forEach(function(project) {
        const option = document.createElement("option");

        option.value = project.id;
        option.textContent = project.name;

        taskProject.appendChild(option);
    });
}

function selectProject(id) {
    const project = projects.find(function(item) {
        return item.id === id;
    });

    if (!project) {
        return;
    }

    selectedProjectId = id;

    selectedProjectName.textContent = project.name;
    selectedProjectDescription.textContent = project.description;

    renderTasks();

    document.getElementById("projectTaskSection").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

showAllTasks.addEventListener("click", function() {
    selectedProjectId = null;

    selectedProjectName.textContent = "All tasks";
    selectedProjectDescription.textContent = "Tasks from every project.";

    renderTasks();
});

function deleteProject(id) {
    const project = projects.find(function(item) {
        return item.id === id;
    });

    if (!project) {
        return;
    }

    const confirmed = confirm(
        "Delete " + project.name + " and all its tasks?"
    );

    if (!confirmed) {
        return;
    }

    projects = projects.filter(function(item) {
        return item.id !== id;
    });

    tasks = tasks.filter(function(task) {
        return task.projectId !== id;
    });

    saveData();

    if (selectedProjectId === id) {
        selectedProjectId = null;
        selectedProjectName.textContent = "Select a project";
        selectedProjectDescription.textContent = "";
    }

    if (editingTaskId !== null) {
        const stillExists = tasks.some(function(task) {
            return task.id === editingTaskId;
        });

        if (!stillExists) {
            editingTaskId = null;
            taskForm.reset();
            submitTaskButton.textContent = "+ Add task";
        }
    }

    renderProjects();
    updateProjectDropdown();
    renderTasks();
}

function isValidDate(dateString) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
        return false;
    }

    const [year, month, day] = dateString.split("-").map(Number);
    const date = new Date(year, month - 1, day);

    return date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day;
}

taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = taskInput.value.trim();
    const category = taskCategory.value;
    const priority = taskPriority.value;
    const dueDate = taskDueDate.value;
    if (!isValidDate(dueDate)) {
        alert("Please select a valid due date.");
        return;
    }
    const projectId = Number(taskProject.value);

    if (!name || !dueDate || !projectId) {
        alert("Please fill all task fields and select a project.");
        return;
    }

    const projectExists = projects.some(function(project) {
        return project.id === projectId;
    });

    if (!projectExists) {
        alert("Please select a valid project.");
        return;
    }

    if (editingTaskId !== null) {
        tasks = tasks.map(function(task) {
            if (task.id === editingTaskId) {
                return {
                    ...task,
                    name: name,
                    category: category,
                    priority: priority,
                    dueDate: dueDate,
                    projectId: projectId
                };
            }

            return task;
        });

        editingTaskId = null;
        submitTaskButton.textContent = "+ Add task";
    } else {
        const newTask = {
            id: nextTaskId,
            name: name,
            category: category,
            priority: priority,
            dueDate: dueDate,
            projectId: projectId,
            completed: false,
            createdAt: Date.now()
        };

        tasks.push(newTask);
        nextTaskId++;
    }

    saveData();

    taskForm.reset();
    taskPriority.value = "Medium";

    renderProjects();
    renderTasks();
});

function renderTasks() {
    taskList.innerHTML = "";

    let filteredTasks = [...tasks];

    if (selectedProjectId !== null) {
        filteredTasks = filteredTasks.filter(function(task) {
            return task.projectId === selectedProjectId;
        });
    }

    const searchText = taskSearch.value.toLowerCase().trim();

    if (searchText !== "") {
        filteredTasks = filteredTasks.filter(function(task) {
            return task.name.toLowerCase().includes(searchText);
        });
    }

    if (statusFilter.value === "Pending") {
        filteredTasks = filteredTasks.filter(function(task) {
            return !task.completed;
        });
    } else if (statusFilter.value === "Completed") {
        filteredTasks = filteredTasks.filter(function(task) {
            return task.completed;
        });
    }

    if (categoryFilter.value !== "All") {
        filteredTasks = filteredTasks.filter(function(task) {
            return task.category === categoryFilter.value;
        });
    }

    if (sortFilter.value === "newest") {
        filteredTasks.sort(function(a, b) {
            return b.createdAt - a.createdAt;
        });
    } else if (sortFilter.value === "oldest") {
        filteredTasks.sort(function(a, b) {
            return a.createdAt - b.createdAt;
        });
    } else if (sortFilter.value === "dueDate") {
        filteredTasks.sort(function(a, b) {
            return a.dueDate.localeCompare(b.dueDate);
        });
    } else if (sortFilter.value === "priority") {
        const priorityOrder = {
            High: 3,
            Medium: 2,
            Low: 1
        };

        filteredTasks.sort(function(a, b) {
            return priorityOrder[b.priority] - priorityOrder[a.priority];
        });
    }

    visibleTaskCount.textContent =
        filteredTasks.length +
        (filteredTasks.length === 1 ? " task" : " tasks");

    if (filteredTasks.length === 0) {
        const empty = document.createElement("div");
        empty.classList.add("empty-state");

        const heading = document.createElement("h3");
        heading.textContent = "No tasks found";

        const message = document.createElement("p");
        message.textContent = "Add a task or change your filters.";

        empty.appendChild(heading);
        empty.appendChild(message);

        taskList.appendChild(empty);

        updateStats();
        return;
    }

    filteredTasks.forEach(function(task) {
        const card = document.createElement("div");
        card.classList.add("task-item");

        if (task.completed) {
            card.classList.add("completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.classList.add("task-checkbox");
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", "Complete task");

        checkbox.addEventListener("change", function() {
            toggleTask(task.id);
        });

        const main = document.createElement("div");
        main.classList.add("task-main");

        const name = document.createElement("span");
        name.classList.add("task-name");
        name.textContent = task.name;

        const meta = document.createElement("div");
        meta.classList.add("task-meta");

        const category = document.createElement("span");
        category.classList.add("task-category");
        category.textContent = task.category;

        const priority = document.createElement("span");
        priority.classList.add(
            "task-priority",
            "priority-" + task.priority.toLowerCase()
        );
        priority.textContent = task.priority + " priority";

        const due = document.createElement("span");
        due.classList.add("task-due");

        const date = new Date(task.dueDate + "T00:00:00");

        due.textContent = "Due: " + date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (!task.completed && date < today) {
            due.classList.add("overdue");
            due.textContent += " · Overdue";
        } else if (!task.completed && date.getTime() === today.getTime()) {
            due.classList.add("due-today");
            due.textContent += " · Today";
        }

        const project = projects.find(function(item) {
            return item.id === task.projectId;
        });

        const projectBadge = document.createElement("span");
        projectBadge.classList.add("task-category");
        projectBadge.textContent = project ? project.name : "Unknown project";

        meta.appendChild(category);
        meta.appendChild(priority);
        meta.appendChild(due);
        meta.appendChild(projectBadge);

        main.appendChild(name);
        main.appendChild(meta);

        const status = document.createElement("span");
        status.classList.add("task-state");

        if (task.completed) {
            status.textContent = "COMPLETED";
            status.classList.add("done");
        } else {
            status.textContent = "PENDING";
        }

        const actions = document.createElement("div");
        actions.classList.add("task-actions");

        const edit = document.createElement("button");
        edit.type = "button";
        edit.classList.add("edit-button");
        edit.textContent = "Edit";

        edit.addEventListener("click", function() {
            editTask(task.id);
        });

        const remove = document.createElement("button");
        remove.type = "button";
        remove.classList.add("delete-button");
        remove.textContent = "Delete";

        remove.addEventListener("click", function() {
            deleteTask(task.id);
        });

        actions.appendChild(edit);
        actions.appendChild(remove);

        card.appendChild(checkbox);
        card.appendChild(main);
        card.appendChild(status);
        card.appendChild(actions);

        taskList.appendChild(card);
    });

    updateStats();
}

function toggleTask(id) {
    tasks = tasks.map(function(task) {
        if (task.id === id) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;
    });

    saveData();
    renderProjects();
    renderTasks();
}

function deleteTask(id) {
    if (!confirm("Are you sure you want to delete this task?")) {
        return;
    }

    tasks = tasks.filter(function(task) {
        return task.id !== id;
    });

    saveData();

    if (editingTaskId === id) {
        editingTaskId = null;
        taskForm.reset();
        submitTaskButton.textContent = "+ Add task";
    }

    renderProjects();
    renderTasks();
}

function editTask(id) {
    const task = tasks.find(function(item) {
        return item.id === id;
    });

    if (!task) {
        return;
    }

    editingTaskId = id;

    taskInput.value = task.name;
    taskCategory.value = task.category;
    taskPriority.value = task.priority;
    taskDueDate.value = task.dueDate;
    taskProject.value = task.projectId;

    submitTaskButton.textContent = "Save changes";

    taskForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

function updateStats() {
    const total = tasks.length;

    const completed = tasks.filter(function(task) {
        return task.completed;
    }).length;

    const pending = total - completed;

    taskCount.textContent = total;
    completedCount.textContent = completed;
    pendingCount.textContent = pending;
}

taskSearch.addEventListener("input", renderTasks);
statusFilter.addEventListener("change", renderTasks);
categoryFilter.addEventListener("change", renderTasks);
sortFilter.addEventListener("change", renderTasks);

clearFiltersButton.addEventListener("click", function() {
    taskSearch.value = "";
    statusFilter.value = "All";
    categoryFilter.value = "All";
    sortFilter.value = "newest";

    renderTasks();
});

updateProjectDropdown();
renderProjects();
renderTasks();
updateStats();
