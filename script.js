let timeRemaining = 1800;
const timerElement = document.getElementById('timer');
const screenElement = document.getElementById('screen');
const glitchVideo = document.getElementById('glitch-video');
const warningText = document.getElementById('warning-text');

const ambientAudio = new Audio('Audio/Spaceship-Ambience.mp3');
ambientAudio.loop = true;
ambientAudio.volume = 0.35;

const alarmAudio = new Audio('Audio/Sci-fi-Alarm.mp3');
alarmAudio.volume - 0.85;

window.addEventListener('click', () => {
    if (ambientAudio.paused && timeRemaining > 0) {
        ambientAudio.play().catch(() => {});
    }
}, {once: true });

const countdown = setInterval(() => {
    if (timeRemaining <= 0) {
        clearInterval(countdown);
        timerElement.innerText = "00.00";
        triggerGameOver();
        return;
    }
    timeRemaining--;
    displayTime();
}, 1000);

function displayTime() {
    let minutes = Math.floor(timeRemaining / 60);
    let seconds = timeRemaining % 60;
    minutes = minutes <10 ? '0' + minutes : minutes;
    seconds = seconds <10 ? '0' + seconds : seconds;
    timerElement.innerText = `${minutes}:${seconds}`;
}

function triggerTimePenalty(secondsToSubtract) {
    alarmAudio.currentTime = 0;
    alarmAudio.play().catch(() => {});

    glitchVideo.classList.remove('hidden');
    glitchVideo.play();
    warningText.classList.remove('hidden');

    let totalSubtracted = 0;
    const rollbackInterval = setInterval(() => {
        if (totalSubtracted < secondsToSubtract && timeRemaining >0) {
            timeRemaining -= 5;
            totalSubtracted += 5;
            displayTime();
        } else {
            clearInterval(rollbackInterval);
        }
    }, 50);

    setTimeout(() => {
        glitchVideo.classList.add('hidden');
        glitchVideo.pause();
        glitchVideo.currentTime = 0;
        screenElement.classList.remove('penalty-flash');
        warningText.classList.add('hidden');

        alarmAudio.pause();
        alarmAudio.currentTime = 0;
    }, 3000);
}

function triggerGameOver() {
    timerElement.innerText = "SYSTEM LOCKED";
    document.querySelectorAll('.danger-icon').forEach((icon) => {
        icon.classList.add('hidden');
    });
}

window.addEventListener('keydown', (event) => {
    if (event.key === 'p' || event.key ==='P') {
        triggerTimePenalty(300);
    }
});

const wsProtocol = window.location.protocol === 'https:' ? 'wss' : 'ws:';
const socket = new WebSocket(`${wsProtocol}//${window.location.host}`);

socket.onopen = () => {
    console.log("Main Clock Screen successfully linked to the game network server!");
};

socket.onmessage = (event) => {
    const cleanMessage = String(event.data).trim();
    if (cleanMessage === 'TRIGGER_PENALTY') {
        triggerTimePenalty(300);
    }
    else if (cleanMessage === 'GAME_WON') {
        clearInterval(countdown);

        document.querySelectorAll('.danger-icon').forEach((icon) => {
            icon.classList.add('hidden');
        });

        const bgVideo = document.getElementById('bg-video');
        if (bgVideo) {
            bgVideo.pause();
            bgVideo.classList.add('hidden');
        }

        timerElement.style.webkitTextStroke = "3px #00ff99";
        timerElement.style.filter = "drop-shadow(0 0 15px #00ff99) drop-shadow(0 0 40px #00ff99)";

        const statusText = document.querySelector('.system-status');
        statusText.innerText = "SYSTEM STABILIZES // CREW SAFE";
        statusText.style.color = "#00ff99";
        statusText.style.textShadow = "0 0 10px #00ff99";

        console.log("VICTORY ROUTINE: Game successfully locked out.");
    }
};