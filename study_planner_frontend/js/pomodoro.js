let time = 1500; // 25 mins
let timerInterval = null;
let isRunning = false;
let mode = "focus"; // break or focus

const display = document.getElementById("timerDisplay");
const sessionType = document.getElementById("sessionType");

function updateDisplay() {
    let m = Math.floor(time / 60);
    let s = time % 60;
    display.textContent = `${m < 10 ? "0"+m : m}:${s < 10 ? "0"+s : s}`;
}

function startTimer() {
    if (isRunning) return;
    isRunning = true;

    timerInterval = setInterval(() => {
        time--;
        updateDisplay();

        if (time <= 0) {
            clearInterval(timerInterval);
            isRunning = false;

            if (mode === "focus") {
                alert("Great job! Time for a 5-minute break.");
                mode = "break";
                time = 300; 
                sessionType.textContent = "Break Time";
            } else {
                alert("Break over! Let's get back to studying.");
                mode = "focus";
                time = 1500;
                sessionType.textContent = "Focus Session";
            }
            startTimer();
        }

    }, 1000);
}

function pauseTimer() {
    clearInterval(timerInterval);
    isRunning = false;
}

function resetTimer() {
    pauseTimer();
    time = 1500;
    mode = "focus";
    sessionType.textContent = "Focus Session";
    updateDisplay();
}

document.getElementById("startBtn").onclick = startTimer;
document.getElementById("pauseBtn").onclick = pauseTimer;
document.getElementById("resetBtn").onclick = resetTimer;

updateDisplay();
