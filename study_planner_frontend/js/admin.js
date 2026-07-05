console.log("ADMIN.JS LOADED ✔");

const BASE_URL = "http://localhost:8080/api";
const token = localStorage.getItem("token");

// Auth protection
if (localStorage.getItem("role") !== "ROLE_ADMIN") {
    window.location.href = "login.html";
}

// ============= Logout =============
document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.clear();
    window.location.href = "login.html";
});

// Sidebar buttons
document.getElementById("btnUsers").addEventListener("click", loadUserManagement);
document.getElementById("btnStats").addEventListener("click", loadDashboard);
document.getElementById("btnReports").addEventListener("click", loadReports);

// Default page
loadDashboard();

/* ============================================================
    1) DASHBOARD (Top Cards + Activity Chart)
============================================================ */
async function loadDashboard() {
    const area = document.getElementById("adminContentArea");
    area.innerHTML = `<h2>Loading Dashboard...</h2>`;

    const res = await fetch(`${BASE_URL}/admin/stats`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    const stats = await res.json();

    area.innerHTML = `
        <h2 class="page-subtitle">Overview</h2>
        
        <div class="stats-grid">
            <div class="stats-card">
                <h3>Total Users</h3>
                <p>${stats.totalUsers}</p>
            </div>
            <div class="stats-card">
                <h3>Total Subjects</h3>
                <p>${stats.totalSubjects}</p>
            </div>
            <div class="stats-card">
                <h3>Total Sessions</h3>
                <p>${stats.totalSessions}</p>
            </div>
            <div class="stats-card">
                <h3>Sessions Today</h3>
                <p>${stats.todaySessions}</p>
            </div>
        </div>

        <br>
        <h2 class="page-subtitle">Charts & Analytics</h2>
        <div class="panel">
            <canvas id="dailyChart"></canvas>
        </div>
    `;

    loadDailyActivityChart();
}

/* ============================================================
    DAILY ACTIVITY CHART
============================================================ */
async function loadDailyActivityChart() {
    const res = await fetch(`${BASE_URL}/admin/reports/daily`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();

    const labels = data.map(d => d.date);
    const counts = data.map(d => d.count);

    new Chart(document.getElementById("dailyChart"), {
        type: "line",
        data: {
            labels,
            datasets: [{
                label: "Sessions per Day",
                data: counts,
                borderWidth: 2
            }]
        }
    });
}

/* ============================================================
    2) USER MANAGEMENT (Search + Filter + Pagination)
============================================================ */
let allUsers = [];
let filteredUsers = [];
let currentPage = 1;
const pageSize = 8;

async function loadUserManagement() {
    const area = document.getElementById("adminContentArea");
    area.innerHTML = `<h2>Loading Users...</h2>`;

    const res = await fetch(`${BASE_URL}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` }
    });

    allUsers = await res.json();
    filteredUsers = [...allUsers];

    renderUserManagementPage();
}

// Render full user management section
function renderUserManagementPage() {
    const area = document.getElementById("adminContentArea");

    area.innerHTML = `
        <h2>User Management</h2>

        <div class="user-controls">
            <input type="text" id="searchInput" placeholder="Search users...">
            
            <select id="filterSelect">
                <option value="all">All Users</option>
                <option value="enabled">Enabled</option>
                <option value="disabled">Disabled</option>
            </select>
        </div>

        <div id="usersTableContainer"></div>
        <div id="paginationBar"></div>
    `;

    document.getElementById("searchInput").addEventListener("input", onSearch);
    document.getElementById("filterSelect").addEventListener("change", onFilter);

    renderUsersTable();
    renderPagination();
}

// Search logic
function onSearch(e) {
    const q = e.target.value.toLowerCase();
    filteredUsers = allUsers.filter(u =>
        u.fullName.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q)
    );

    currentPage = 1;
    renderUsersTable();
    renderPagination();
}

// Filter logic
function onFilter(e) {
    const f = e.target.value;

    if (f === "enabled") {
        filteredUsers = allUsers.filter(u => u.enabled);
    } else if (f === "disabled") {
        filteredUsers = allUsers.filter(u => !u.enabled);
    } else {
        filteredUsers = [...allUsers];
    }

    currentPage = 1;
    renderUsersTable();
    renderPagination();
}

// Pagination logic
function renderPagination() {
    const totalPages = Math.ceil(filteredUsers.length / pageSize);
    const bar = document.getElementById("paginationBar");

    let html = `<div class="pagination">`;

    for (let i = 1; i <= totalPages; i++) {
        html += `<button class="page-btn ${i === currentPage ? "active" : ""}" onclick="goToPage(${i})">${i}</button>`;
    }

    html += `</div>`;
    bar.innerHTML = html;
}

function goToPage(page) {
    currentPage = page;
    renderUsersTable();
    renderPagination();
}

// Render table
function renderUsersTable() {
    const start = (currentPage - 1) * pageSize;
    const pageUsers = filteredUsers.slice(start, start + pageSize);

    let html = `
        <table class="user-table">
            <tr>
                <th>ID</th>
                <th>Full Name</th>
                <th>Username</th>
                <th>Status</th>
                <th>Actions</th>
            </tr>
    `;

    pageUsers.forEach(u => {
        html += `
            <tr>
                <td>${u.id}</td>
                <td>${u.fullName}</td>
                <td>${u.username}</td>
                <td>${u.enabled ? "Enabled" : "Disabled"}</td>
                <td>

                    <button class="blue-btn" onclick="toggleUser(${u.id})">Enable/Disable</button>

                    <button class="red-btn" onclick="deleteUser(${u.id})">Delete</button>

                    <button onclick="openProfile(${u.id})">Profile</button>
                </td>
            </tr>
        `;
    });

    html += "</table>";
    document.getElementById("usersTableContainer").innerHTML = html;
}

/* ============================================================
    USER PROFILE MODAL
============================================================ */
async function openProfile(userId) {
    const res = await fetch(`${BASE_URL}/admin/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();

    const user = data.user;
    const subjects = data.subjects;
    const sessions = data.sessions;

    document.getElementById("adminContentArea").innerHTML += `
        <div class="modal-overlay" onclick="closeModal()"></div>
        
        <div class="modal">
            <h2>${user.fullName}</h2>
            <p><b>Username:</b> ${user.username}</p>
            <p><b>Status:</b> ${user.enabled ? "Enabled" : "Disabled"}</p>

            <h3>Subjects (${subjects.length})</h3>
            ${subjects.map(s => `<p>📘 ${s.name}</p>`).join("")}

            <h3>Sessions (${sessions.length})</h3>
            ${sessions.map(s => `<p>🕒 ${s.date} — ${s.duration}m</p>`).join("")}

            <button onclick="closeModal()" class="blue-btn">Close</button>
        </div>
    `;
}

function closeModal() {
    document.querySelectorAll(".modal, .modal-overlay").forEach(el => el.remove());
}

/* ============================================================
    ENABLE/DISABLE USER
============================================================ */
async function toggleUser(id) {
    await fetch(`${BASE_URL}/admin/users/toggle/${id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` }
    });

    loadUserManagement();
}

/* ============================================================
    DELETE USER
============================================================ */
async function deleteUser(id) {
    if (!confirm("Are you sure?")) return;

    await fetch(`${BASE_URL}/admin/users/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
    });

    loadUserManagement();
}

/* ============================================================
    3) REPORTS PAGE
============================================================ */
async function loadReports() {
    const area = document.getElementById("adminContentArea");
    area.innerHTML = `
        <h2>Reports</h2>

        <div class="report-buttons">
            <button onclick="loadActiveUsersReport()">Most Active Users</button>
            <button onclick="loadTopSubjectsReport()">Most Studied Subjects</button>
            <button onclick="loadDailyReport()">Daily Activity</button>
            <button onclick="loadDisabledUsersReport()">Disabled Users</button>
            <button onclick="exportData()">Export Data</button>
        </div>

        <div id="reportContent" class="panel"></div>
    `;
}

async function loadActiveUsersReport() {
    const res = await fetch(`${BASE_URL}/admin/reports/active-users`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();

    document.getElementById("reportContent").innerHTML =
        data.map(u => `<p>👤 ${u.user} — ${u.totalMinutes} minutes</p>`).join("");
}

async function loadTopSubjectsReport() {
    const res = await fetch(`${BASE_URL}/admin/reports/subjects`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();

    document.getElementById("reportContent").innerHTML =
        data.map(s => `<p>📘 ${s.subject} — ${s.totalMinutes}m</p>`).join("");
}

async function loadDailyReport() {
    const res = await fetch(`${BASE_URL}/admin/reports/daily`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();

    document.getElementById("reportContent").innerHTML =
        data.map(d => `<p>${d.date} — ${d.count} sessions</p>`).join("");
}

async function loadDisabledUsersReport() {
    const res = await fetch(`${BASE_URL}/admin/reports/disabled-users`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();

    document.getElementById("reportContent").innerHTML =
        data.map(u => `<p>🚫 ${u.username}</p>`).join("");
}

/* ============================================================
    EXPORT ALL DATA
============================================================ */
async function exportData() {
    const res = await fetch(`${BASE_URL}/admin/export/all`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();

    const file = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json"
    });

    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = "studyplanner_export.json";
    a.click();
}
