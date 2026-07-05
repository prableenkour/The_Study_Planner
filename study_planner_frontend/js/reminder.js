function saveReminder() {
    const time = document.getElementById("reminderTime").value;
    localStorage.setItem("reminderTime", time);
    alert("Reminder set!");
}

// Auto notifier
setInterval(() => {
    const remindTime = localStorage.getItem("reminderTime");
    if (!remindTime) return;

    let [h, m] = remindTime.split(":");
    let now = new Date();

    if (now.getHours() == h && now.getMinutes() == m) {
        new Notification("Study Reminder", {
            body: "⏳ Time to study! Stay consistent 💪",
        });
    }

}, 60000);

// Ask permission once
if (Notification.permission !== "granted") {
    Notification.requestPermission();
}
