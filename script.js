
const STORAGE_KEY = "taskflow_tasks";

// APPLICATION STATE
let tasks = [];
let currentFilter = "all";

// DOM ELEMENTS
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const message = document.getElementById("message");

const totalCount = document.getElementById("total-count");
const remainingCount = document.getElementById("remaining-count");
const completedCount = document.getElementById("completed-count");

const progressFill = document.getElementById("progress-fill");
const progressPercent = document.getElementById("progress-percent");

const clearCompletedBtn = document.getElementById("clear-completed");

// LOAD TASKS SAFELY FROM LOCAL STORAGE
function loadTasks() {
    try {
        const savedTasks = localStorage.getItem(STORAGE_KEY);

        if (!savedTasks) {
            tasks = [];
            return;
        }

        const parsedTasks = JSON.parse(savedTasks);

        if (!Array.isArray(parsedTasks)) {
            tasks = [];
            return;
        }

        tasks = parsedTasks.filter(task =>
            task &&
            typeof task.id === "string" &&
            typeof task.text === "string" &&
            typeof task.completed === "boolean"
        );

    } catch (error) {
        console.warn("Unable to load saved tasks:", error);
        tasks = [];
    }
}

// SAVE TASKS
function saveTasks() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
        console.error("Unable to save tasks:", error);
        showMessage("Storage unavailable. Changes may not be saved.");
    }
}

// SHOW MESSAGES
function showMessage(text) {
    message.textContent = text;
}

// ADD TASK
function addTask(text) {

    const cleanText = text.trim();

    if (!cleanText) {
        showMessage("Please enter a task before adding!");
        taskInput.focus();
        return;
    }

    const newTask = {
        id: crypto.randomUUID(),
        text: cleanText,
        completed: false
    };

    tasks.push(newTask);

    saveTasks();
    renderTasks();

    taskInput.value = "";
    showMessage("");
    taskInput.focus();
}

// COMPLETE OR UNCOMPLETE TASK
function toggleTask(id) {

    tasks = tasks.map(task => {
        if (task.id === id) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;
    });

    saveTasks();
    renderTasks();
}

// DELETE TASK
function deleteTask(id) {

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    renderTasks();
}

// CLEAR COMPLETED TASKS
function clearCompleted() {

    tasks = tasks.filter(task => !task.completed);

    saveTasks();
    renderTasks();
}

// FILTER TASKS
function getFilteredTasks() {

    if (currentFilter === "active") {
        return tasks.filter(task => !task.completed);
    }

    if (currentFilter === "completed") {
        return tasks.filter(task => task.completed);
    }

    return tasks;
}

// UPDATE STATISTICS
function updateStats() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const remaining = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    totalCount.textContent = total;
    completedCount.textContent = completed;
    remainingCount.textContent = remaining;

    progressPercent.textContent = percentage + "%";
    progressFill.style.width = percentage + "%";
}

// DISPLAY TASKS
function renderTasks() {

    taskList.replaceChildren();

    const filteredTasks = getFilteredTasks();

    filteredTasks.forEach(task => {

        const taskItem = document.createElement("div");
        taskItem.className = "task-item";

        if (task.completed) {
            taskItem.classList.add("completed");
        }

        // CHECKBOX
        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.className = "task-checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute(
            "aria-label",
            "Mark task as completed"
        );

        checkbox.addEventListener("change", () => {
            toggleTask(task.id);
        });

        // TASK TEXT
        const taskText = document.createElement("span");

        taskText.className = "task-text";

        // Safe text rendering
        taskText.textContent = task.text;

        // DELETE BUTTON
        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.setAttribute(
            "aria-label",
            "Delete task: " + task.text
        );

        deleteButton.addEventListener("click", () => {
            deleteTask(task.id);
        });

        taskItem.append(
            checkbox,
            taskText,
            deleteButton
        );

        taskList.appendChild(taskItem);
    });

    emptyState.hidden = filteredTasks.length !== 0;
    taskList.hidden = filteredTasks.length === 0;

    updateStats();
}

// FORM SUBMISSION
taskForm.addEventListener("submit", event => {

    event.preventDefault();

    addTask(taskInput.value);

});

// FILTER BUTTONS
document.querySelectorAll(".filter").forEach(button => {

    button.addEventListener("click", () => {

        currentFilter = button.dataset.filter;

        document.querySelectorAll(".filter").forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        renderTasks();
    });

});

// CLEAR COMPLETED BUTTON
clearCompletedBtn.addEventListener("click", clearCompleted);

// CURRENT DATE
document.getElementById("today-date").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

// COPYRIGHT YEAR
document.getElementById("year").textContent =
    new Date().getFullYear();

// INITIALIZE APPLICATION
loadTasks();
renderTasks();
