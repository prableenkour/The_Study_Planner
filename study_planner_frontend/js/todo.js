let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function renderTasks() {
    const list = document.getElementById("taskList");
    list.innerHTML = "";

    tasks.forEach((task, i) => {
        list.innerHTML += `
            <div class="task ${task.done ? "complete" : ""}">
                <span onclick="toggleTask(${i})">${task.text}</span>
                <button onclick="deleteTask(${i})">❌</button>
            </div>
        `;
    });
}

function addTask() {
    const input = document.getElementById("taskInput");
    const text = input.value.trim();
    if (!text) return;

    tasks.push({ text, done: false });
    input.value = "";
    saveTasks();
    renderTasks();
}

function toggleTask(i) {
    tasks[i].done = !tasks[i].done;
    saveTasks();
    renderTasks();
}

function deleteTask(i) {
    tasks.splice(i, 1);
    saveTasks();
    renderTasks();
}

renderTasks();
