// js/progress.js
console.log("progress.js loaded");
const API_BASE_URL = "http://localhost:8080/api";

async function loadProgress() {
  const token = localStorage.getItem("token");
  if (!token) { window.location.href = "login.html"; return; }

  try {
    const res = await fetch(`${API_BASE_URL}/user/progress`, {
      headers: { "Authorization": "Bearer " + token }
    });

    if (!res.ok) {
      document.getElementById("progressList").innerHTML = "<p>Failed to load progress</p>";
      return;
    }

    const data = await res.json();
    const container = document.getElementById("progressList");
    container.innerHTML = "";

    if (!Array.isArray(data) || data.length === 0) {
      container.innerHTML = "<p>No progress recorded yet.</p>";
      return;
    }

    // find max to scale bars
    let max = 0;
    data.forEach(d => { if ((d.totalMinutes || 0) > max) max = d.totalMinutes; });
    if (max === 0) max = 1;

    data.forEach(d => {
      const subj = d.subjectName || d.name || "Unknown";
      const mins = d.totalMinutes || 0;
      const pct = Math.round((mins / max) * 100);

      const card = document.createElement("div");
      card.className = "card small-card";
      card.style.marginTop = "12px";

      card.innerHTML = `
        <h3>${escapeHtml(subj)}</h3>
        <p>${mins} minutes</p>
        <div style="background: rgba(255,255,255,0.06); height:12px; border-radius:8px; overflow:hidden;">
          <div style="height:12px; width:${pct}%; background:var(--primary);"></div>
        </div>
      `;
      container.appendChild(card);
    });

  } catch (err) {
    console.error(err);
    document.getElementById("progressList").innerHTML = "<p>Server error</p>";
  }
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;")
                    .replaceAll('"',"&quot;").replaceAll("'","&#39;");
}

document.addEventListener("DOMContentLoaded", () => {
  loadProgress();
});
