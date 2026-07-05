console.log("USER.JS LOADED ✔");

const BASE_URL = "http://localhost:8080/api";

// ⭐ IMPORT NOTIFICATION FUNCTIONS
import { addNotification } from "./notifications.js";

// ====== COMMON TOKEN CHECK ======
function getToken() {
    const token = localStorage.getItem("token");
    if (!token) {
        alert("Please login first!");
        window.location.href = "login.html";
    }
    return token;
}

// =============================
// SHOW USERNAME IN DASHBOARD
// =============================
export function loadUsername() {
    const user = localStorage.getItem("username");
    if (user && document.getElementById("usernameText")) {
        document.getElementById("usernameText").textContent = user;
    }
}

// =============================
// 1️⃣ ADD SUBJECT
// =============================
export async function addSubject(name) {
    try {
        const res = await fetch(`${BASE_URL}/user/addSubject`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + getToken()
            },
            body: JSON.stringify({ name })
        });

        if (!res.ok) {
            alert("Failed to add subject");
            return false;
        }

        // ⭐ Add notification
        addNotification("📘 New subject added: " + name);

        alert("Subject added successfully!");
        return true;

    } catch (err) {
        console.error(err);
        alert("Error connecting to server");
        return false;
    }
}

// =============================
// 2️⃣ ADD SESSION
// =============================
export async function addSession(subjectId, duration, notes) {
    try {
        const res = await fetch(`${BASE_URL}/user/addSession`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + getToken()
            },
            body: JSON.stringify({
                subjectId,
                duration,
                notes
            })
        });

        if (!res.ok) {
            alert("Failed to log study session");
            return false;
        }

        // ⭐ Add notification
        addNotification("⏱️ Study session logged (" + duration + " mins)");

        alert("Session added successfully!");
        return true;

    } catch (err) {
        console.error(err);
        alert("Error connecting to server");
        return false;
    }
}

// =============================
// 3️⃣ GET TODAY'S SESSIONS
// =============================
export async function loadTodaySessions() {
    try {
        const res = await fetch(`${BASE_URL}/user/today`, {
            headers: { "Authorization": "Bearer " + getToken() }
        });

        if (!res.ok) {
            alert("Error loading today's sessions");
            return [];
        }

        return await res.json();

    } catch (err) {
        console.error(err);
        alert("Server error");
        return [];
    }
}

// =============================
// 4️⃣ GET PROGRESS REPORT
// =============================
export async function loadProgress() {
    try {
        const res = await fetch(`${BASE_URL}/user/progress`, {
            headers: { "Authorization": "Bearer " + getToken() }
        });

        if (!res.ok) {
            alert("Error loading progress");
            return [];
        }

        return await res.json();

    } catch (err) {
        console.error(err);
        alert("Server error");
        return [];
    }
}
