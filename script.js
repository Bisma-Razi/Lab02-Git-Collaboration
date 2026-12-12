
// Date and clock
function updateTime() {
    const now = new Date();

    document.getElementById("date").textContent =
        now.toDateString();

    document.getElementById("clock").textContent =
        now.toLocaleTimeString();
}

setInterval(updateTime, 1000);
updateTime();


// Tasks
let tasks = JSON.parse(localStorage.getItem("workspaceTasks")) || [];

function displayTasks() {
    const taskList = document.getElementById("taskList");
    taskList.innerHTML = "";

    tasks.forEach((task, index) => {
        const li = document.createElement("li");
        const span = document.createElement("span");
        const deleteBtn = document.createElement("button");

        span.textContent = task;
        deleteBtn.textContent = "Delete";

        deleteBtn.onclick = function () {
            tasks.splice(index, 1);
            saveTasks();
        };

        li.appendChild(span);
        li.appendChild(deleteBtn);
        taskList.appendChild(li);
    });
}

function addTask() {
    const input = document.getElementById("taskInput");
    const task = input.value.trim();

    if (task === "") {
        alert("Please enter a task!");
        return;
    }

    tasks.push(task);
    input.value = "";
    saveTasks();
}

function saveTasks() {
    localStorage.setItem("workspaceTasks", JSON.stringify(tasks));
    displayTasks();
}


// Notes
const notesInput = document.getElementById("notesInput");

notesInput.value = localStorage.getItem("workspaceNotes") || "";

function saveNotes() {
    localStorage.setItem("workspaceNotes", notesInput.value);
    alert("Notes saved successfully!");
}


// Login button
function showLogin() {
    alert("Login feature is not connected yet.");
}


// Display saved tasks
displayTasks();
