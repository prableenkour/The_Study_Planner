// js/add-session.js
console.log("add-session.js loaded");
const API_BASE = "http://localhost:8080/api";

async function loadSubjectsDropdown() {
  const token = localStorage.getItem("token");
  if (!token) { window.location.href = "login.html"; return; }

  try {
    const res = await fetch(`${API_BASE}/user/subjects`, {
      headers: { "Authorization": "Bearer " + token }
    });

    if (!res.ok) {
      const alt = await fetch(`${API_BASE}/user/subjects/all`, { 
        headers: { "Authorization": "Bearer " + token } 
      });

      if (!alt.ok) throw new Error("Cannot load subjects");

      const subjectsAlt = await alt.json();
      populateSubjects(subjectsAlt);
      return;
    }

    const subjects = await res.json();
    populateSubjects(subjects);

  } catch (err) {
    console.error("loadSubjects error:", err);
    document.getElementById("subjectDropdown").innerHTML =
      "<option value=''>No subjects</option>";
  }
}

function populateSubjects(subjects) {
  const dropdown = document.getElementById("subjectDropdown");
  if (!dropdown) return;

  dropdown.innerHTML = `<option value="">Select Subject</option>`;
  subjects.forEach(s => {
    const opt = document.createElement("option");
    opt.value = s.id;
    opt.textContent = s.name;
    dropdown.appendChild(opt);
  });

  // 🔥 also fill edit modal dropdown
  const editDropdown = document.getElementById("editSubject");
  if (editDropdown) {
    editDropdown.innerHTML = dropdown.innerHTML;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const token = localStorage.getItem("token");
  if (!token) { window.location.href = "login.html"; return; }

  const dateInput = document.getElementById("sessionDate");
  if (dateInput) dateInput.value = new Date().toISOString().slice(0, 10);

  loadSubjectsDropdown();
  loadUserSessions();  // 🔥 load session list

  const form = document.getElementById("sessionForm");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const subjectId = document.getElementById("subjectDropdown").value;
    const date = document.getElementById("sessionDate").value;
    const duration = parseInt(document.getElementById("sessionDuration").value, 10);
    const notes = document.getElementById("sessionNotes").value;

    if (!subjectId) { alert("Select subject"); return; }
    if (!duration || duration <= 0) { alert("Enter valid duration"); return; }

    try {
      const res = await fetch(`${API_BASE}/user/sessions/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + token
        },
        body: JSON.stringify({
          subjectId: Number(subjectId),
          date,
          duration,
          notes
        })
      });

      if (res.ok) {
        alert("Session added");
        window.location.href = "today.html";
      } else {
        const txt = await res.text();
        alert("Failed: " + txt);
      }
    } catch (err) {
      console.error(err);
      alert("Server error");
    }
  });
});


// ====================================================
// 🔥 LOAD USER SESSIONS
// ====================================================
async function loadUserSessions() {
  const token = localStorage.getItem("token");
  if (!token) return;

  try {
    const res = await fetch(`${API_BASE}/user/sessions/all`, {
      headers: { "Authorization": "Bearer " + token }
    });

    const sessions = await res.json();
    const sessionList = document.getElementById("sessionList");

    if (!sessions || sessions.length === 0) {
      sessionList.innerHTML = `<p class="empty-msg">No sessions added</p>`;
      return;
    }

    sessionList.innerHTML = sessions
      .map(s => `
        <div class="session-item">
          <div>
            <strong>${s.subjectName}</strong><br>
            <small>${s.date} • ${s.duration} min</small><br>
            <em>${s.notes || ""}</em>
          </div>

          <div class="session-actions">
              <button class="edit-btn"
                onclick="openEditModal(${s.id}, '${s.subjectId}', '${s.date}', '${s.duration}', \`${s.notes || ""}\`)">
                <i class='fa-solid fa-pen'></i>
              </button>

              <button class="delete-btn" onclick="deleteSession(${s.id})">
                <i class='fa-solid fa-trash'></i>
              </button>
          </div>
        </div>
      `)
      .join("");

  } catch (err) {
    console.error("loadUserSessions error:", err);
  }
}


// ====================================================
// 🔥 DELETE SESSION
// ====================================================
async function deleteSession(id) {
  const token = localStorage.getItem("token");
  if (!token) return;

  if (!confirm("Delete this session?")) return;

  try {
    const res = await fetch(`${API_BASE}/user/sessions/delete/${id}`, {
      method: "DELETE",
      headers: { "Authorization": "Bearer " + token }
    });

    if (res.ok) {
      alert("Session deleted");
      loadUserSessions();
    } else {
      alert("Failed to delete session");
    }
  } catch (err) {
    console.error("delete error:", err);
  }
}


// ====================================================
// 🔥 EDIT MODAL LOGIC
// ====================================================
let currentEditId = null;

function openEditModal(id, subjectId, date, duration, notes) {
  currentEditId = id;

  document.getElementById("editSubject").value = subjectId;
  document.getElementById("editDate").value = date;
  document.getElementById("editDuration").value = duration;
  document.getElementById("editNotes").value = notes;

  document.getElementById("editModal").classList.remove("hidden");
}

function closeEditModal() {
  document.getElementById("editModal").classList.add("hidden");
}


// ====================================================
// 🔥 SAVE EDITED SESSION
// ====================================================
document.getElementById("saveEditBtn").addEventListener("click", async () => {
  const token = localStorage.getItem("token");
  if (!token) return;

  const updatedSession = {
    subjectId: Number(document.getElementById("editSubject").value),
    date: document.getElementById("editDate").value,
    duration: Number(document.getElementById("editDuration").value),
    notes: document.getElementById("editNotes").value
  };

  try {
    const res = await fetch(`${API_BASE}/user/sessions/update/${currentEditId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + token
      },
      body: JSON.stringify(updatedSession)
    });

    if (res.ok) {
      alert("Session updated!");
      closeEditModal();
      loadUserSessions();
    } else {
      alert("Failed to update session");
    }
  } catch (err) {
    console.error("update error:", err);
  }
});
