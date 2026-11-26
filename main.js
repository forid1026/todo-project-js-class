
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const submitBtn = document.getElementById("submitBtn");
const taskList = document.getElementById("taskList");

const searchInput = document.getElementById("searchInput");
const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const remainingTasks = document.getElementById("remainingTasks");
const clearCompleted = document.getElementById("clearCompleted");
const filterButtons = document.querySelectorAll(".filter-btn");

// Load tasks from LocalStorage
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

let currentFilter = "all";
let editTaskId = null;

// Save tasks
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Add or Update task
taskForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const taskText = taskInput.value.trim();

    if (taskText === "") {
        alert("Please enter a task!");
        return;
    }

    if (editTaskId !== null) {
        tasks = tasks.map(function (task) {
            if (task.id === editTaskId) {
                return { ...task, text: taskText };
            }

            return task;
        });

        editTaskId = null;
        submitBtn.textContent = "Add Task";

    } else {
        const newTask = {
            id: Date.now(),
            text: taskText,
            completed: false
        };

        tasks.push(newTask);
    }

    taskInput.value = "";

    saveTasks();
    renderTasks();
});

// Render tasks
function renderTasks() {
    taskList.innerHTML = "";

    const searchText = searchInput.value.toLowerCase().trim();

    const filteredTasks = tasks.filter(function (task) {

        const matchesSearch = task.text.toLowerCase().includes(searchText);

        const matchesFilter =
            currentFilter === "all" ||
            (currentFilter === "active" && !task.completed) ||
            (currentFilter === "completed" && task.completed);

        return matchesSearch && matchesFilter;
    });

    if (filteredTasks.length === 0) {
        const emptyMessage = document.createElement("li");
        emptyMessage.className = "empty";
        emptyMessage.textContent = "No tasks found!";
        taskList.appendChild(emptyMessage);
    }

    filteredTasks.forEach(function (task) {

        const li = document.createElement("li");
        li.className = "task-item";

        if (task.completed) {
            li.classList.add("completed");
        }

        // Checkbox
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", function () {
            toggleTask(task.id);
        });

        // Task text
        const taskText = document.createElement("span");
        taskText.className = "task-text";
        taskText.textContent = task.text;

        // Edit button
        const editButton = document.createElement("button");
        editButton.className = "action-btn edit-btn";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", function () {
            editTask(task.id);
        });

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.className = "action-btn delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function () {
            deleteTask(task.id);
        });

        li.appendChild(checkbox);
        li.appendChild(taskText);
        li.appendChild(editButton);
        li.appendChild(deleteButton);

        taskList.appendChild(li);
    });

    updateStats();
}

// Complete / Incomplete task
function toggleTask(id) {
    tasks = tasks.map(function (task) {
        if (task.id === id) {
            return { ...task, completed: !task.completed };
        }

        return task;
    });

    saveTasks();
    renderTasks();
}

// Edit task
function editTask(id) {
    const task = tasks.find(function (task) {
        return task.id === id;
    });

    if (!task) return;

    taskInput.value = task.text;
    editTaskId = id;

    submitBtn.textContent = "Update Task";
    taskInput.focus();
}

// Delete task
function deleteTask(id) {
    tasks = tasks.filter(function (task) {
        return task.id !== id;
    });

    if (editTaskId === id) {
        editTaskId = null;
        taskInput.value = "";
        submitBtn.textContent = "Add Task";
    }

    saveTasks();
    renderTasks();
}

// Search tasks
searchInput.addEventListener("input", function () {
    renderTasks();
});

// Filter tasks
filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {

        filterButtons.forEach(function (btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        currentFilter = button.dataset.filter;

        renderTasks();
    });
});

// Update statistics
function updateStats() {
    const total = tasks.length;

    const completed = tasks.filter(function (task) {
        return task.completed;
    }).length;

    const remaining = total - completed;

    totalTasks.textContent = total;
    completedTasks.textContent = completed;
    remainingTasks.textContent = remaining;
}

// Clear completed tasks
clearCompleted.addEventListener("click", function () {

    tasks = tasks.filter(function (task) {
        return !task.completed;
    });

    editTaskId = null;
    taskInput.value = "";
    submitBtn.textContent = "Add Task";

    saveTasks();
    renderTasks();
});

// Initial render
renderTasks();
