
// ===================================
// DEVFLOW - DAY 1
// Task Management Functionality
// ===================================

// 1. Select HTML elements

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");

const taskCount = document.getElementById("taskCount");
const completedCount = document.getElementById("completedCount");
const pendingCount = document.getElementById("pendingCount");

// 2. Create an empty array to store tasks

let tasks = [];
let nextId = 1;


// 3. Listen for form submission

taskForm.addEventListener("submit", function (event) {

    // Prevent page refresh
    event.preventDefault();

    // Get input and remove extra spaces
    const taskName = taskInput.value.trim();

    // Don't allow empty tasks
    if (taskName === "") {
        taskInput.focus();
        return;
    }

    // Create a task object
    const newTask = {
        id: nextId,
        name: taskName,
        completed: false
    };

    // Add task to array
    tasks.push(newTask);

    nextId++;

    // Update dashboard
    renderTasks();

    // Clear input
    taskInput.value = "";
    taskInput.focus();

});


// 4. Display all tasks

function renderTasks() {

    // Clear previous task elements
    taskList.innerHTML = "";

    // Show empty state if there are no tasks
    if (tasks.length === 0) {

        taskList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">✦</div>
                <h3>Your space is waiting!</h3>
                <p>Add your first task and start making progress.</p>
            </div>
        `;

        updateStats();
        return;
    }

    // Loop through every task
    tasks.forEach(function (task) {

        // Create task container
        const taskElement = document.createElement("div");

        taskElement.classList.add("task-item");

        if (task.completed) {
            taskElement.classList.add("completed");
        }

        // Create checkbox
        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.classList.add("task-checkbox");
        checkbox.checked = task.completed;

        // When checkbox changes
        checkbox.addEventListener("change", function () {

            toggleTask(task.id);

        });

        // Create task name
        const taskName = document.createElement("span");

        taskName.classList.add("task-name");
        taskName.textContent = task.name;

        // Create status
        const status = document.createElement("span");

        status.classList.add("task-state");

        status.textContent = task.completed
            ? "COMPLETED"
            : "PENDING";

        // Create delete button
        const deleteButton = document.createElement("button");

        deleteButton.classList.add("delete-button");
        deleteButton.textContent = "Delete";

        // Delete task when clicked
        deleteButton.addEventListener("click", function () {

            deleteTask(task.id);

        });

        // Add everything to task container
        taskElement.appendChild(checkbox);
        taskElement.appendChild(taskName);
        taskElement.appendChild(status);
        taskElement.appendChild(deleteButton);

        // Add task container to task list
        taskList.appendChild(taskElement);

    });

    // Update statistics
    updateStats();

}


// 5. Mark task as completed or pending

function toggleTask(id) {

    tasks = tasks.map(function (task) {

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


// 6. Delete a task

function deleteTask(id) {

    tasks = tasks.filter(function (task) {

        return task.id !== id;

    });

    renderTasks();

}


// 7. Update dashboard statistics

function updateStats() {

    const total = tasks.length;

    const completed = tasks.filter(function (task) {

        return task.completed === true;

    }).length;

    const pending = total - completed;

    taskCount.textContent = total;

    completedCount.textContent = completed;

    pendingCount.textContent = pending;

}


// 8. Initial dashboard render

renderTasks();
