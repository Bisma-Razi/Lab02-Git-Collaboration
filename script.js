// =====================================================
// Date and clock
// =====================================================
function updateTime() {
    const now = new Date();
    document.getElementById("date").textContent = now.toDateString();
    document.getElementById("clock").textContent = now.toLocaleTimeString();
}

setInterval(updateTime, 1000);
updateTime();


// =====================================================
// Per-user storage keys
// Login nahi hai to purani (guest) keys use hongi,
// login hai to har user ki apni alag keys hongi.
// =====================================================
function getCurrentUser() {
    return JSON.parse(localStorage.getItem("workspaceCurrentUser"));
}

function storageKey(base) {
    const user = getCurrentUser();
    return user ? base + "_" + user.email : base;
}


// =====================================================
// Tasks
// =====================================================
let tasks = [];

function loadTasks() {
    tasks = JSON.parse(localStorage.getItem(storageKey("workspaceTasks"))) || [];
    displayTasks();
}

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
    localStorage.setItem(storageKey("workspaceTasks"), JSON.stringify(tasks));
    displayTasks();
}


// =====================================================
// Notes
// =====================================================
const notesInput = document.getElementById("notesInput");

function loadNotes() {
    notesInput.value = localStorage.getItem(storageKey("workspaceNotes")) || "";
}

function saveNotes() {
    localStorage.setItem(storageKey("workspaceNotes"), notesInput.value);
    alert("Notes saved successfully!");
}


// =====================================================
// Daily goals (checkboxes)
// =====================================================
const goalBoxes = document.querySelectorAll(".goal");

function loadGoals() {
    const saved = JSON.parse(localStorage.getItem(storageKey("workspaceGoals"))) || [];
    goalBoxes.forEach((box, i) => {
        box.checked = saved[i] || false;
    });
}

goalBoxes.forEach(box => {
    box.addEventListener("change", () => {
        const state = Array.from(goalBoxes).map(b => b.checked);
        localStorage.setItem(storageKey("workspaceGoals"), JSON.stringify(state));
    });
});


// =====================================================
// Load all data of current user (or guest)
// =====================================================
function loadAllData() {
    loadTasks();
    loadNotes();
    loadGoals();
}


// =====================================================
// Page switching (Workspace <-> Login page)
// =====================================================
function showWorkspace() {
    document.getElementById("authPage").classList.add("hidden");
    document.getElementById("home").classList.remove("hidden");
}

function showAuthPage() {
    document.getElementById("home").classList.add("hidden");
    document.getElementById("authPage").classList.remove("hidden");
    switchTab("login");
}

// Nav links dabane par workspace wapas khul jaye
document.querySelectorAll("nav a").forEach(link => {
    link.addEventListener("click", showWorkspace);
});


// =====================================================
// Login / Logout button
// =====================================================
function updateAuthUI() {
    const user = getCurrentUser();
    const authBtn = document.getElementById("authBtn");
    const userName = document.getElementById("userName");
    const title = document.getElementById("welcomeTitle");

    if (user) {
        userName.textContent = "Hi, " + user.name;
        authBtn.textContent = "Logout";
        title.textContent = "Welcome, " + user.name + "!";
    } else {
        userName.textContent = "";
        authBtn.textContent = "Login";
        title.textContent = "Welcome to My Workspace";
    }
}

function handleAuth() {
    if (getCurrentUser()) {
        // Logout
        localStorage.removeItem("workspaceCurrentUser");
        updateAuthUI();
        loadAllData();
        showWorkspace();
    } else {
        showAuthPage();
    }
}


// =====================================================
// Login / Signup logic
// =====================================================
const message = document.getElementById("message");

function showMessage(text, type) {
    message.textContent = text;
    message.className = "auth-message " + (type || "");
}

function switchTab(tab) {
    const isLogin = tab === "login";
    document.getElementById("loginForm").classList.toggle("hidden", !isLogin);
    document.getElementById("signupForm").classList.toggle("hidden", isLogin);
    document.getElementById("loginTab").classList.toggle("active", isLogin);
    document.getElementById("signupTab").classList.toggle("active", !isLogin);
    showMessage("", "");
}

// Password plain text mein save nahi hota, hash bana kar save hota hai
async function hashPassword(password) {
    if (window.crypto && crypto.subtle) {
        const data = new TextEncoder().encode(password);
        const buffer = await crypto.subtle.digest("SHA-256", data);
        return Array.from(new Uint8Array(buffer))
            .map(b => b.toString(16).padStart(2, "0"))
            .join("");
    }
    return btoa(password); // fallback
}

function getUsers() {
    return JSON.parse(localStorage.getItem("workspaceUsers")) || [];
}

// Sign up
document.getElementById("signupForm").addEventListener("submit", async function (e) {
    e.preventDefault();

    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim().toLowerCase();
    const password = document.getElementById("signupPassword").value;

    const users = getUsers();

    if (users.some(u => u.email === email)) {
        showMessage("This email is already registered. Please login.", "error");
        return;
    }

    users.push({ name, email, password: await hashPassword(password) });
    localStorage.setItem("workspaceUsers", JSON.stringify(users));

    showMessage("Account created! You can login now.", "success");
    this.reset();
    setTimeout(() => {
        switchTab("login");
        document.getElementById("loginEmail").value = email;
    }, 1000);
});

// Login
document.getElementById("loginForm").addEventListener("submit", async function (e) {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = await hashPassword(document.getElementById("loginPassword").value);

    const user = getUsers().find(u => u.email === email && u.password === password);

    if (!user) {
        showMessage("Wrong email or password.", "error");
        return;
    }

    localStorage.setItem("workspaceCurrentUser", JSON.stringify({ name: user.name, email: user.email }));
    this.reset();
    updateAuthUI();
    loadAllData();
    showWorkspace();
});


// =====================================================
// Start
// =====================================================
updateAuthUI();
loadAllData();