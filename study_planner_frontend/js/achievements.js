function checkAchievements() {
    let sessions = JSON.parse(localStorage.getItem("sessions")) || [];
    let streak = Number(localStorage.getItem("streak") || 0);

    let badges = [];

    if (sessions.length >= 10) badges.push("📘 10 Study Sessions");
    if (streak >= 5) badges.push("🔥 5-Day Streak");
    if (streak >= 10) badges.push("⚡ 10-Day Streak");
    if (sessions.length >= 30) badges.push("🏆 Study Master");

    localStorage.setItem("badges", JSON.stringify(badges));
}
