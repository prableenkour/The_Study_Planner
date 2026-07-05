console.log("SCRIPT.JS IS RUNNING ✔");

// Backend API Base URL
const BASE_URL = "http://localhost:8080/api";

/* ======================
   SIGNUP FUNCTIONALITY
====================== */
document.addEventListener("DOMContentLoaded", () => {

    const signupForm = document.getElementById("signupForm");
    if (signupForm) {
        signupForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const data = {
                fullName: document.getElementById("fullName").value,
                username: document.getElementById("username").value,
                email: document.getElementById("email").value,   // ⭐ ADDED
                password: document.getElementById("password").value,
                role: document.getElementById("role").value
            };

            try {
                const res = await fetch(`${BASE_URL}/auth/signup`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(data)
                });

                const message = await res.text();   // backend returns plain text

                if (message.startsWith("Error")) {
                    alert(message);   // ⭐ SHOWS username/email exists error
                    return;
                }

                alert("Signup Successful! Please login.");
                window.location.href = "login.html";

            } catch (err) {
                console.error(err);
                alert("Error connecting to server");
            }
        });
    }

    /* ======================
       LOGIN FUNCTIONALITY
    ====================== */
    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const data = {
                username: document.getElementById("loginUsername").value,
                password: document.getElementById("loginPassword").value
            };

            try {
                const res = await fetch(`${BASE_URL}/auth/login`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(data)
                });

                if (!res.ok) {
                    alert("Invalid username or password!");
                    return;
                }

                const user = await res.json();

				// Save token & role
				localStorage.setItem("token", user.token);
				localStorage.setItem("role", user.role);

				// ⭐ Save real user details returned from backend
				localStorage.setItem("username", user.username);
				localStorage.setItem("fullName", user.fullName);
				localStorage.setItem("email", user.email);
				localStorage.setItem("profilePic", user.profilePic || "");

				// Redirect based on role
				if (user.role === "ROLE_ADMIN") {
				    window.location.href = "admin.html";
				} else {
				    window.location.href = "user.html";
				}


            } catch (err) {
                console.error(err);
                alert("Error connecting to server");
            }
        });
    }

});
