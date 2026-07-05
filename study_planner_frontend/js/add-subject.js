// js/add-subject.js
console.log("add-subject.js loaded");

import { addNotification } from "./notifications.js";

const API = "http://localhost:8080/api";

document.addEventListener("DOMContentLoaded", () => {

  const form = document.getElementById("subjectForm");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please login.");
      window.location.href = "login.html";
      return;
    }

    const name = document.getElementById("subjectName").value.trim();
    const description = document.getElementById("subjectDescription").value.trim();

    if (!name) {
      alert("Please enter a subject name");
      return;
    }

    try {
      const res = await fetch(`${API}/user/subjects/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + token
        },
        body: JSON.stringify({ name, description })
      });

      if (res.ok) {

        // ADD NOTIFICATION
        addNotification(`📘 New subject added: ${name}`);

        alert("Subject added");
        window.location.href = "user.html";

      } else {
        alert("Failed: " + await res.text());
      }

    } catch (err) {
      console.error(err);
      alert("Server error");
    }

  });

});
