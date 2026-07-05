export function getNotifications() {
    try {
        const raw = localStorage.getItem("notifications");
        const parsed = JSON.parse(raw);

        if (Array.isArray(parsed)) {
            return parsed;
        }

        // If parsed is NOT an array → reset it
        return [];
    } catch (e) {
        return [];
    }
}

export function addNotification(message) {
    const list = getNotifications();

    list.unshift({
        message,
        time: new Date().toLocaleString(),
    });

    localStorage.setItem("notifications", JSON.stringify(list));
}

export function clearNotifications() {
    localStorage.setItem("notifications", JSON.stringify([]));
}
