
// ============================================
// DEVFLOW - DAY 2
// Complete Task Management System
// ============================================


// ============================================
// 1. SELECT HTML ELEMENTS
// ============================================

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");

const taskCategory = document.getElementById("taskCategory");
const taskPriority = document.getElementById("taskPriority");
const taskDueDate = document.getElementById("taskDueDate");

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


// ============================================
// 2. TASK DATA
// ============================================

let tasks = [];

let nextId = 1;

let editingTaskId = null;


// ============================================
// 3. ADD OR UPDATE TASK
// ============================================

taskForm.addEventListener("submit", function(event) {

    // Prevent page refresh
    event.preventDefault();

    // Get values from input fields
    const name = taskInput.value.trim();

    const category = taskCategory.value;

    const priority = taskPriority.value;

    const dueDate = taskDueDate.value;


    // Validate task name and due date
    if (name === "" || dueDate === "") {

        alert("Please enter a task name and due date.");

        return;

    }


    // Check whether we are editing an existing task
    if (editingTaskId !== null) {

        tasks = tasks.map(function(task) {

            if (task.id === editingTaskId) {

                return {
                    ...task,
                    name: name,
                    category: category,
                    priority: priority,
                    dueDate: dueDate
                };

            }

            return task;

        });

        // Exit edit mode
        editingTaskId = null;

        submitTaskButton.textContent = "+ Add task";

    }


    // Otherwise create a new task
    else {

        const newTask = {

            id: nextId,

            name: name,

            category: category,

            priority: priority,

            dueDate: dueDate,

            completed: false,

            createdAt: Date.now()

        };

        // Add task to array
        tasks.push(newTask);

        nextId++;

    }


    // Reset form
    taskForm.reset();

    taskPriority.value = "Medium";

    // Update dashboard
    renderTasks();

    taskInput.focus();

});


// ============================================
// 4. RENDER TASKS
// ============================================

function renderTasks() {

    // Clear previous task elements
    taskList.innerHTML = "";


    // Make a copy of the original tasks
    let filteredTasks = [...tasks];


    // ========================================
    // SEARCH TASKS
    // ========================================

    const searchText = taskSearch.value.toLowerCase().trim();

    if (searchText !== "") {

        filteredTasks = filteredTasks.filter(function(task) {

            return task.name.toLowerCase().includes(searchText);

        });

    }


    // ========================================
    // FILTER BY STATUS
    // ========================================

    const selectedStatus = statusFilter.value;

    if (selectedStatus === "Pending") {

        filteredTasks = filteredTasks.filter(function(task) {

            return task.completed === false;

        });

    }

    else if (selectedStatus === "Completed") {

        filteredTasks = filteredTasks.filter(function(task) {

            return task.completed === true;

        });

    }


    // ========================================
    // FILTER BY CATEGORY
    // ========================================

    const selectedCategory = categoryFilter.value;

    if (selectedCategory !== "All") {

        filteredTasks = filteredTasks.filter(function(task) {

            return task.category === selectedCategory;

        });

    }


    // ========================================
    // SORT TASKS
    // ========================================

    const selectedSort = sortFilter.value;


    // Newest tasks first
    if (selectedSort === "newest") {

        filteredTasks.sort(function(a, b) {

            return b.createdAt - a.createdAt;

        });

    }


    // Oldest tasks first
    else if (selectedSort === "oldest") {

        filteredTasks.sort(function(a, b) {

            return a.createdAt - b.createdAt;

        });

    }


    // Earliest due date first
    else if (selectedSort === "dueDate") {

        filteredTasks.sort(function(a, b) {

            return a.dueDate.localeCompare(b.dueDate);

        });

    }


    // Highest priority first
    else if (selectedSort === "priority") {

        const priorityOrder = {

            High: 3,

            Medium: 2,

            Low: 1

        };

        filteredTasks.sort(function(a, b) {

            return priorityOrder[b.priority] - priorityOrder[a.priority];

        });

    }


    // ========================================
    // UPDATE VISIBLE TASK COUNT
    // ========================================

    visibleTaskCount.textContent =
        filteredTasks.length +
        (filteredTasks.length === 1 ? " task" : " tasks");


    // ========================================
    // DISPLAY EMPTY STATE
    // ========================================

    if (filteredTasks.length === 0) {

        const emptyState = document.createElement("div");

        emptyState.classList.add("empty-state");

        const emptyIcon = document.createElement("div");
        emptyIcon.classList.add("empty-icon");
        emptyIcon.textContent = "✦";

        const emptyTitle = document.createElement("h3");

        const emptyMessage = document.createElement("p");

        if (tasks.length === 0) {

            emptyTitle.textContent = "Your space is waiting!";

            emptyMessage.textContent =
                "Add your first task and start making progress.";

        }

        else {

            emptyTitle.textContent = "No tasks found!";

            emptyMessage.textContent =
                "No tasks match your search or filters.";

        }

        emptyState.appendChild(emptyIcon);
        emptyState.appendChild(emptyTitle);
        emptyState.appendChild(emptyMessage);

        taskList.appendChild(emptyState);

        updateStats();

        return;

    }


    // ========================================
    // DISPLAY EACH TASK
    // ========================================

    filteredTasks.forEach(function(task) {


        // Create main task container
        const taskElement = document.createElement("div");

        taskElement.classList.add("task-item");


        // Add completed class if task is completed
        if (task.completed) {

            taskElement.classList.add("completed");

        }


        // ====================================
        // CHECKBOX
        // ====================================

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";

        checkbox.classList.add("task-checkbox");

        checkbox.checked = task.completed;

        checkbox.setAttribute("aria-label", "Mark task complete");


        // Listen for checkbox changes
        checkbox.addEventListener("change", function() {

            toggleTask(task.id);

        });


        // ====================================
        // TASK INFORMATION
        // ====================================

        const taskMain = document.createElement("div");

        taskMain.classList.add("task-main");


        // Task name
        const taskName = document.createElement("span");

        taskName.classList.add("task-name");

        taskName.textContent = task.name;


        // Task metadata container
        const taskMeta = document.createElement("div");

        taskMeta.classList.add("task-meta");


        // ====================================
        // CATEGORY BADGE
        // ====================================

        const categoryBadge = document.createElement("span");

        categoryBadge.classList.add("task-category");

        categoryBadge.textContent = task.category;


        // ====================================
        // PRIORITY BADGE
        // ====================================

        const priorityBadge = document.createElement("span");

        priorityBadge.classList.add("task-priority");

        priorityBadge.classList.add(
            "priority-" + task.priority.toLowerCase()
        );

        priorityBadge.textContent = task.priority + " priority";


        // ====================================
        // DUE DATE BADGE
        // ====================================

        const dueBadge = document.createElement("span");

        dueBadge.classList.add("task-due");


        // Convert date string into Date object
        const today = new Date();

        today.setHours(0, 0, 0, 0);


        const dueDate = new Date(task.dueDate + "T00:00:00");


        // Format date
        const formattedDate = dueDate.toLocaleDateString("en-IN", {

            day: "numeric",

            month: "short",

            year: "numeric"

        });


        dueBadge.textContent = "Due: " + formattedDate;


        // Check if task is overdue
        if (!task.completed && dueDate < today) {

            dueBadge.classList.add("overdue");

            dueBadge.textContent += " · Overdue";

        }


        // Check if task is due today
        else if (
            !task.completed &&
            dueDate.getTime() === today.getTime()
        ) {

            dueBadge.classList.add("due-today");

            dueBadge.textContent += " · Today";

        }


        // ====================================
        // TASK STATUS
        // ====================================

        const status = document.createElement("span");

        status.classList.add("task-state");


        if (task.completed) {

            status.textContent = "COMPLETED";

            status.classList.add("done");

        }

        else {

            status.textContent = "PENDING";

        }


        // ====================================
        // TASK ACTIONS
        // ====================================

        const actions = document.createElement("div");

        actions.classList.add("task-actions");


        // ====================================
        // EDIT BUTTON
        // ====================================

        const editButton = document.createElement("button");

        editButton.type = "button";

        editButton.classList.add("edit-button");

        editButton.textContent = "Edit";


        editButton.addEventListener("click", function() {

            editTask(task.id);

        });


        // ====================================
        // DELETE BUTTON
        // ====================================

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";

        deleteButton.classList.add("delete-button");

        deleteButton.textContent = "Delete";


        deleteButton.addEventListener("click", function() {

            deleteTask(task.id);

        });


        // ====================================
        // BUILD TASK ELEMENT
        // ====================================

        taskMeta.appendChild(categoryBadge);

        taskMeta.appendChild(priorityBadge);

        taskMeta.appendChild(dueBadge);


        taskMain.appendChild(taskName);

        taskMain.appendChild(taskMeta);


        actions.appendChild(editButton);

        actions.appendChild(deleteButton);


        taskElement.appendChild(checkbox);

        taskElement.appendChild(taskMain);

        taskElement.appendChild(status);

        taskElement.appendChild(actions);


        // Add task to HTML
        taskList.appendChild(taskElement);

    });


    // Update statistics
    updateStats();

}


// ============================================
// 5. TOGGLE TASK COMPLETION
// ============================================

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


    renderTasks();

}


// ============================================
// 6. DELETE TASK
// ============================================

function deleteTask(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this task?"
    );


    if (!confirmed) {

        return;

    }


    // Remove selected task
    tasks = tasks.filter(function(task) {

        return task.id !== id;

    });


    // Exit edit mode if this task was being edited
    if (editingTaskId === id) {

        editingTaskId = null;

        taskForm.reset();

        submitTaskButton.textContent = "+ Add task";

    }


    renderTasks();

}


// ============================================
// 7. EDIT TASK
// ============================================

function editTask(id) {


    // Find selected task
    const task = tasks.find(function(task) {

        return task.id === id;

    });


    if (!task) {

        return;

    }


    // Enter edit mode
    editingTaskId = id;


    // Fill form with existing task information
    taskInput.value = task.name;

    taskCategory.value = task.category;

    taskPriority.value = task.priority;

    taskDueDate.value = task.dueDate;


    // Change button text
    submitTaskButton.textContent = "Save changes";


    // Focus input
    taskInput.focus();


    // Scroll to task form
    taskForm.scrollIntoView({

        behavior: "smooth",

        block: "center"

    });

}


// ============================================
// 8. UPDATE DASHBOARD STATISTICS
// ============================================

function updateStats() {


    // Total number of tasks
    const total = tasks.length;


    // Count completed tasks
    const completed = tasks.filter(function(task) {

        return task.completed === true;

    }).length;


    // Calculate pending tasks
    const pending = total - completed;


    // Display values
    taskCount.textContent = total;

    completedCount.textContent = completed;

    pendingCount.textContent = pending;

}


// ============================================
// 9. SEARCH TASKS
// ============================================

taskSearch.addEventListener("input", function() {

    renderTasks();

});


// ============================================
// 10. FILTER TASKS
// ============================================

statusFilter.addEventListener("change", function() {

    renderTasks();

});


categoryFilter.addEventListener("change", function() {

    renderTasks();

});


sortFilter.addEventListener("change", function() {

    renderTasks();

});


// ============================================
// 11. CLEAR FILTERS
// ============================================

clearFiltersButton.addEventListener("click", function() {

    // Reset search
    taskSearch.value = "";


    // Reset status filter
    statusFilter.value = "All";


    // Reset category filter
    categoryFilter.value = "All";


    // Reset sorting
    sortFilter.value = "newest";


    renderTasks();

});


// ============================================
// 12. INITIAL DASHBOARD RENDER
// ============================================

renderTasks();
