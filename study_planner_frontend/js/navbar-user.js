// navbar-user.js

document.addEventListener("DOMContentLoaded", () => {

    document.getElementById("navbar").innerHTML = `
    <nav class="navbar">
        <div class="nav-left">
            <h2 class="logo">📘 Study Planner</h2>
        </div>

        <div class="nav-right">

            <!-- Notification Icon -->
            <div class="notif-icon" id="notifBtn">
                <i class="fa-solid fa-bell"></i>
                <span class="notif-badge" id="notifCount"></span>
            </div>

            <!-- Notification Dropdown -->
            <div class="notif-dropdown" id="notifDropdown">
                <p class="notif-title">Notifications</p>
                <div id="notifList">
                    <p class="notif-empty">No new notifications</p>
                </div>
            </div>

            <!-- Theme Toggle -->
            <button class="theme-btn"><i class="fa-solid fa-circle-half-stroke"></i></button>

            <!-- Profile Dropdown -->
            <div class="profile-menu">
                <span class="nav-username" id="navUserName">User</span>

                <img src="https://i.ibb.co/4pDNDk1/avatar.png"
                     class="profile-icon" id="profileBtn">

                <div class="dropdown" id="dropdownMenu">
                    <p class="dropdown-user" id="dropdownUsername">User</p>
                    <p class="dropdown-email" id="dropdownEmail">email</p>

                    <hr style="opacity:0.3; margin:8px 0;">

                    <a href="profile.html"><i class="fa-solid fa-user"></i> Profile</a>
                    <a href="settings.html"><i class="fa-solid fa-gear"></i> Settings</a>
                    <a id="dropdownLogout"><i class="fa-solid fa-right-from-bracket"></i> Logout</a>
                </div>
            </div>

        </div>
    </nav>
    `;

    // Load user info
    const username = localStorage.getItem("username") || "User";
    const email = localStorage.getItem("email") || "email@example.com";
    const profilePic = localStorage.getItem("profilePic");

    document.getElementById("navUserName").textContent = username;
    document.getElementById("dropdownUsername").textContent = username;
    document.getElementById("dropdownEmail").textContent = email;

    if (profilePic) {
        document.getElementById("profileBtn").src = profilePic;
    }

    // Profile dropdown
    document.getElementById("profileBtn").addEventListener("click", () => {
        document.getElementById("dropdownMenu").classList.toggle("show");
    });

    document.addEventListener("click", (e) => {
        if (!e.target.closest(".profile-menu")) {
            document.getElementById("dropdownMenu").classList.remove("show");
        }
    });

    // Logout
    document.getElementById("dropdownLogout").addEventListener("click", () => {
        localStorage.clear();
        window.location.href = "login.html";
    });

    // Signal theme.js
    setTimeout(() => {
        document.dispatchEvent(new Event("navbarLoaded"));
    }, 50);
});
