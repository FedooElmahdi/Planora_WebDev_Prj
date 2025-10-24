// DOM Elements
const timerDisplay = document.getElementById('timer');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const sessionCountDisplay = document.getElementById('sessionCount');
const totalTimeDisplay = document.getElementById('totalTime');
const currentSessionNameDisplay = document.getElementById('currentSessionName');
const progressRing = document.querySelector('.progress-ring-circle');
const sessionNameInput = document.getElementById('sessionName');
const focusTimeInput = document.getElementById('focusTime');

// Timer Configuration
let FOCUS_TIME = 25 * 60; // Default 25 minutes in seconds
const BREAK_TIME = 5 * 60;  // 5 minutes in seconds

// App State
let timeLeft = FOCUS_TIME;
let isRunning = false;
let isFocusMode = true;
let timerInterval = null;
let sessionsCompleted = 0;
let totalFocusTime = 0;

// Initialize progress ring visual
setupProgressRing();

// Event Listeners
startBtn.addEventListener('click', startTimer);
pauseBtn.addEventListener('click', pauseTimer);
resetBtn.addEventListener('click', resetTimer);
focusTimeInput.addEventListener('change', updateFocusTime);

// Update focus time based on user input
function updateFocusTime() {
    const minutes = parseInt(focusTimeInput.value) || 25;
    FOCUS_TIME = minutes * 60;
    
    if (!isRunning) {
        timeLeft = FOCUS_TIME;
        updateDisplay();
        updateProgressRing(100);
    }
}

// Progress Ring Setup
function setupProgressRing() {
    const radius = progressRing.r.baseVal.value;
    const circumference = radius * 2 * Math.PI;
    
    progressRing.style.strokeDasharray = `${circumference} ${circumference}`;
    progressRing.style.strokeDashoffset = circumference;
}

// Start Timer
function startTimer() {
    if (!isRunning) {
        isRunning = true;
        
        // Update session name display
        const sessionName = sessionNameInput.value.trim() || 'Unnamed Session';
        currentSessionNameDisplay.textContent = sessionName;
        
        timerInterval = setInterval(updateTimer, 1000);
        updateButtonStates();
    }
}

// Pause Timer
function pauseTimer() {
    if (isRunning) {
        isRunning = false;
        clearInterval(timerInterval);
        updateButtonStates();
    }
}

// Reset Timer
function resetTimer() {
    pauseTimer();
    
    // Reset to focus mode with current focus time
    isFocusMode = true;
    FOCUS_TIME = (parseInt(focusTimeInput.value) || 25) * 60;
    timeLeft = FOCUS_TIME;
    updateDisplay();
    updateButtonStates();
    updateProgressRing(100);
}

// Update Timer
function updateTimer() {
    timeLeft--;
    
    updateDisplay();
    
    const totalTime = isFocusMode ? FOCUS_TIME : BREAK_TIME;
    const progressPercent = (timeLeft / totalTime) * 100;
    updateProgressRing(progressPercent);
    
    if (timeLeft <= 0) {
        timerFinished();
    }
}

// Update Display
function updateDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// Update Progress Ring
function updateProgressRing(percent) {
    const radius = progressRing.r.baseVal.value;
    const circumference = radius * 2 * Math.PI;
    
    const offset = circumference - (percent / 100) * circumference;
    progressRing.style.strokeDashoffset = offset;
}

// Timer Finished
function timerFinished() {
    pauseTimer();
    
    if (isFocusMode) {
        sessionsCompleted++;
        totalFocusTime += FOCUS_TIME / 60;
        
        sessionCountDisplay.textContent = sessionsCompleted;
        totalTimeDisplay.textContent = `${totalFocusTime} min`;
        
        isFocusMode = false;
        timeLeft = BREAK_TIME;
        
        alert('Focus session complete! Time for a break. If you would like to skip the 5 minute break, press restart.  ');
    } else {
        isFocusMode = true;
        FOCUS_TIME = (parseInt(focusTimeInput.value) || 25) * 60;
        timeLeft = FOCUS_TIME;
        alert('Break over! Ready to focus again?');
    }
    
    updateDisplay();
    updateButtonStates();
    updateProgressRing(100);
}

// Update Button States
function updateButtonStates() {
    if (isRunning) {
        startBtn.style.display = 'none';
        pauseBtn.style.display = 'block';
    } else {
        startBtn.style.display = 'block';
        pauseBtn.style.display = 'none';
    }
    
    startBtn.textContent = isFocusMode ? 'Start Focus' : 'Start Break';
}