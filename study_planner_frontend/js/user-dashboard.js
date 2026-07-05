// js/user-dashboard.js
console.log("user-dashboard.js loaded");

const BASE_URL = "http://localhost:8080/api";

function requireTokenOrRedirect() {
  const token = localStorage.getItem("token");
  if (!token) {
    alert("Please login first.");
    window.location.href = "login.html";
    return null;
  }
  return token;
}

// load username into dashboard
function loadDashboardUsername() {
  const username = localStorage.getItem("username") || "User";
  const el = document.getElementById("usernameText");
  if (el) el.textContent = username;
}

// attach card actions (if needed)
document.addEventListener("DOMContentLoaded", () => {
  loadDashboardUsername();
  if (!requireTokenOrRedirect()) return;

  // cards are anchors to pages; no further wiring required
});
