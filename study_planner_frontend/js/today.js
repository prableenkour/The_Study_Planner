// js/today.js
console.log("today.js loaded");
const API = "http://localhost:8080/api";

async function loadToday() {
  const token = localStorage.getItem("token");
  if (!token) { window.location.href = "login.html"; return; }

  try {
    // ✅ FIXED ENDPOINT
    const res = await fetch(`${API}/user/sessions/today`, {
      headers: { "Authorization": "Bearer " + token }
    });

    if (!res.ok) {
      const txt = await res.text();
      document.getElementById("todaySessions").innerHTML = `<p>Error: ${txt}</p>`;
      return;
    }

    const sessions = await res.json();
    const container = document.getElementById("todaySessions");
    container.innerHTML = "";

    if (!Array.isArray(sessions) || sessions.length === 0) {
      container.innerHTML = "<p>No sessions for today.</p>";
      return;
    }

    sessions.forEach(s => {
      const card = document.createElement("div");
      card.className = "card small-card";
      card.style.marginTop = "12px";

      const subject = s.subjectName || (s.subject && s.subject.name) || "Unspecified";
      const notes = s.notes || "No notes";
      const duration = s.duration || s.totalMinutes || 0;

      card.innerHTML = `
        <h3>${escapeHtml(subject)}</h3>
        <p><i class="fa-solid fa-clock"></i> ${duration} minutes</p>
        <p><i class="fa-solid fa-note-sticky"></i> ${escapeHtml(notes)}</p>
      `;
      container.appendChild(card);
    });

  } catch (err) {
    console.error(err);
    document.getElementById("todaySessions").innerHTML = "<p>Server error</p>";
  }
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#39;");
}

document.addEventListener("DOMContentLoaded", () => {
  loadToday();
});
