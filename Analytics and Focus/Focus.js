/**
 * Focus.js
 * Unified logic for Pomodoro Timer, Analytics, and Navigation.
 */

document.addEventListener('DOMContentLoaded', () => {
    // [NEW] Initialize Navigation
    initNavigation();

    if (document.getElementById('timer')) {
        initTimerPage();
    } else if (document.getElementById('weeklyChart')) {
        initAnalyticsPage();
    }
});

// [PART A: TIMER PAGE LOGIC]
function initTimerPage() {
    const timerDisplay = document.getElementById('timer');
    const timerEdit = document.getElementById('timerEdit');
    const minutesInput = document.getElementById('minutesInput');
    const secondsInput = document.getElementById('secondsInput');
    const startFocusBtn = document.getElementById('startFocus');
    const takeBreakBtn = document.getElementById('takeBreak');
    const pauseTimerBtn = document.getElementById('pauseTimer');
    const saveTimeBtn = document.getElementById('saveTime');
    const cancelTimeBtn = document.getElementById('cancelTime');
    const modeButtons = document.querySelectorAll('.mode-btn');
    const sessionNameInput = document.getElementById('sessionName');
    const sessionCountDisplay = document.getElementById('sessionCount');
    const currentSessionDisplay = document.getElementById('currentSession');
    const sessionList = document.getElementById('sessionList');
    const progressRing = document.querySelector('.progress-ring-circle');
    const modal = document.getElementById('modal');
    
    let timerInterval = null;
    let timeLeft = 0;
    let isRunning = false;
    let isPaused = false;
    let isFocusMode = true; 
    let settings = { focusDuration: 25 * 60, breakDuration: 5 * 60 };
    let focusSessions = 0;
    let sessionHistory = [];

    const radius = 130;
    const circumference = 2 * Math.PI * radius;

    if (progressRing) {
        progressRing.style.strokeDasharray = `${circumference} ${circumference}`;
        progressRing.style.strokeDashoffset = 0;
    }
    
    loadSettings();
    loadHistory();
    resetTimerState();

    if(startFocusBtn) startFocusBtn.addEventListener('click', startFocus);
    if(takeBreakBtn) takeBreakBtn.addEventListener('click', startBreak);
    if(pauseTimerBtn) pauseTimerBtn.addEventListener('click', togglePause);
    
    if(timerDisplay) timerDisplay.addEventListener('click', openEditMode);
    if(saveTimeBtn) saveTimeBtn.addEventListener('click', saveEditMode);
    if(cancelTimeBtn) cancelTimeBtn.addEventListener('click', closeEditMode);
    
    modeButtons.forEach(btn => {
        btn.addEventListener('click', (e) => switchEditTab(e.target.dataset.mode));
    });

    if(document.getElementById('modalButton')) {
        document.getElementById('modalButton').addEventListener('click', () => {
            modal.style.display = 'none';
        });
    }

    function startFocus() {
        stopTimer();
        isFocusMode = true;
        timeLeft = settings.focusDuration;
        sessionNameInput.disabled = true;
        currentSessionDisplay.textContent = sessionNameInput.value.trim() || 'Unnamed Session';
        currentSessionDisplay.classList.remove('text-muted');
        updateButtonsRunning();
        startTicker();
    }

    function startBreak() {
        stopTimer();
        isFocusMode = false;
        timeLeft = settings.breakDuration;
        currentSessionDisplay.textContent = "On Break";
        currentSessionDisplay.classList.add('text-muted');
        updateButtonsRunning();
        startTicker();
    }

    function togglePause() {
        if (!isRunning) return;
        isPaused = !isPaused;
        if (isPaused) {
            clearInterval(timerInterval);
            pauseTimerBtn.textContent = 'Resume';
        } else {
            pauseTimerBtn.textContent = 'Pause';
            startTicker();
        }
    }

    function startTicker() {
        isRunning = true;
        isPaused = false;
        updateDisplay();
        clearInterval(timerInterval);
        timerInterval = setInterval(() => {
            timeLeft--;
            updateDisplay();
            if (timeLeft <= 0) completeSession();
        }, 1000);
    }

    function stopTimer() {
        clearInterval(timerInterval);
        isRunning = false;
        isPaused = false;
    }

    function completeSession() {
        stopTimer();
        if (isFocusMode) {
            focusSessions++;
            sessionCountDisplay.textContent = focusSessions;
            const sessionData = {
                name: sessionNameInput.value.trim() || 'Focus Session',
                date: new Date().toISOString(),
                duration: settings.focusDuration
            };
            sessionHistory.unshift(sessionData);
            saveHistory();
            renderHistoryList();
            showModal('Session Complete', 'Great work! Time for a break?');
        } else {
            showModal('Break Over', 'Ready to focus again?');
        }
        resetTimerState();
    }

    function updateDisplay() {
        const m = Math.floor(timeLeft / 60);
        const s = timeLeft % 60;
        timerDisplay.textContent = `${m.toString().padStart(2,'0')}:${s.toString().padStart(2,'0')}`;
        const totalTime = isFocusMode ? settings.focusDuration : settings.breakDuration;
        const percent = timeLeft / totalTime;
        const offset = circumference - (percent * circumference);
        if(progressRing) progressRing.style.strokeDashoffset = offset;
    }

    function resetTimerState() {
        stopTimer();
        sessionNameInput.disabled = false;
        isFocusMode = true; 
        timeLeft = settings.focusDuration;
        updateDisplay();
        startFocusBtn.textContent = 'Start Focus';
        startFocusBtn.classList.remove('restart-mode');
        takeBreakBtn.style.display = 'inline-block';
        pauseTimerBtn.style.display = 'none';
        pauseTimerBtn.textContent = 'Pause';
        if(progressRing) progressRing.style.strokeDashoffset = 0;
    }

    function updateButtonsRunning() {
        startFocusBtn.textContent = 'Restart';
        startFocusBtn.classList.add('restart-mode');
        pauseTimerBtn.style.display = 'inline-block';
    }

    let editTab = 'focus';
    
    function openEditMode() {
        if (isRunning && !isPaused) togglePause();
        timerDisplay.style.display = 'none';
        timerEdit.style.display = 'block';
        switchEditTab(isFocusMode ? 'focus' : 'break');
    }

    function switchEditTab(mode) {
        editTab = mode;
        modeButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === mode);
        });
        const duration = (mode === 'focus') ? settings.focusDuration : settings.breakDuration;
        minutesInput.value = Math.floor(duration / 60);
        secondsInput.value = duration % 60;
    }

    function saveEditMode() {
        const m = parseInt(minutesInput.value) || 0;
        const s = parseInt(secondsInput.value) || 0;
        const total = (m * 60) + s;
        if (total <= 0) return alert("Time must be > 0");
        if (editTab === 'focus') {
            settings.focusDuration = total;
            localStorage.setItem('pomodoroFocusTime', total);
            if (!isRunning && isFocusMode) timeLeft = total;
        } else {
            settings.breakDuration = total;
            localStorage.setItem('pomodoroBreakTime', total);
            if (!isRunning && !isFocusMode) timeLeft = total;
        }
        updateDisplay();
        closeEditMode();
    }

    function closeEditMode() {
        timerDisplay.style.display = 'block';
        timerEdit.style.display = 'none';
    }

    function loadSettings() {
        const sFocus = localStorage.getItem('pomodoroFocusTime');
        const sBreak = localStorage.getItem('pomodoroBreakTime');
        if (sFocus) settings.focusDuration = parseInt(sFocus);
        if (sBreak) settings.breakDuration = parseInt(sBreak);
    }

    function loadHistory() {
        const sHist = localStorage.getItem('pomodoroSessionHistory');
        const sCount = localStorage.getItem('pomodoroSessionCount');
        if (sHist) {
            sessionHistory = JSON.parse(sHist);
            renderHistoryList();
        }
        if (sCount) {
            focusSessions = parseInt(sCount);
            sessionCountDisplay.textContent = focusSessions;
        }
    }

    function saveHistory() {
        localStorage.setItem('pomodoroSessionHistory', JSON.stringify(sessionHistory));
        localStorage.setItem('pomodoroSessionCount', focusSessions);
    }

    function renderHistoryList() {
        if(!sessionList) return;
        sessionList.innerHTML = '';
        sessionHistory.slice(0, 5).forEach(session => {
            const div = document.createElement('div');
            div.className = 'session-item';
            const d = new Date(session.date);
            div.innerHTML = `<span>${session.name}</span><span style="font-size:0.8em">${d.toLocaleDateString()}</span>`;
            sessionList.appendChild(div);
        });
    }

    function showModal(t, m) {
        document.getElementById('modalTitle').textContent = t;
        document.getElementById('modalMessage').textContent = m;
        modal.style.display = 'flex';
    }
}

// [PART B: ANALYTICS PAGE LOGIC]
function initAnalyticsPage() {
    const totalFocusTimeEl = document.getElementById('totalFocusTime');
    const totalSessionsEl = document.getElementById('totalSessions');
    const weeklyChartCanvas = document.getElementById('weeklyChart');
    const dailyLineChartCanvas = document.getElementById('dailyLineChart');
    const loadingEl = document.getElementById('loading');
    
    let weeklyChartInstance = null;
    let dailyLineChartInstance = null;

    loadDataAndRender();

    const exportBtn = document.getElementById('exportWeeklyData');
    if(exportBtn) exportBtn.addEventListener('click', () => console.log('Export not implemented'));

    function loadDataAndRender() {
        if(loadingEl) loadingEl.style.display = 'flex';

        const rawHistory = localStorage.getItem('pomodoroSessionHistory');
        let sessionHistory = rawHistory ? JSON.parse(rawHistory) : [];

        // If no history, we generate data just so the user sees something
        if (sessionHistory.length === 0) {
            sessionHistory = generateDemoData();
        }

        const weeklyStats = processWeeklyData(sessionHistory);

        renderSummary(weeklyStats);
        renderWeeklyBarChart(weeklyStats);
        renderDailyLineChart(weeklyStats); 

        if(loadingEl) loadingEl.style.display = 'none';
    }

    function generateDemoData() {
        const demo = [];
        for (let i = 0; i < 15; i++) {
            const d = new Date();
            d.setDate(d.getDate() - Math.floor(Math.random() * 7));
            demo.push({
                name: "Demo Session",
                date: d.toISOString(),
                duration: (25 * 60)
            });
        }
        return demo;
    }

    function processWeeklyData(history) {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const stats = {
            days: days, 
            minutes: [0,0,0,0,0,0,0],
            sessions: [0,0,0,0,0,0,0],
            totalMinutes: 0,
            totalSessions: 0
        };

        const now = new Date();
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(now.getDate() - 7);

        history.forEach(session => {
            const sDate = new Date(session.date);
            if (sDate >= oneWeekAgo && sDate <= now) {
                const dayIndex = sDate.getDay(); 
                const durationMins = (session.duration || 1500) / 60;

                stats.minutes[dayIndex] += durationMins;
                stats.sessions[dayIndex] += 1;
                stats.totalMinutes += durationMins;
                stats.totalSessions += 1;
            }
        });

        return stats;
    }

    function renderSummary(stats) {
        if(totalFocusTimeEl) totalFocusTimeEl.textContent = `${Math.round(stats.totalMinutes)}m`;
        if(totalSessionsEl) totalSessionsEl.textContent = stats.totalSessions;
    }

    function renderWeeklyBarChart(stats) {
        if(!weeklyChartCanvas) return;
        const ctx = weeklyChartCanvas.getContext('2d');
        if (weeklyChartInstance) weeklyChartInstance.destroy();

        const colorTeal = '#0ea5e9';
        const colorGrid = '#e1e7f5';

        weeklyChartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: stats.days,
                datasets: [{
                    label: 'Focus Minutes',
                    data: stats.minutes,
                    backgroundColor: colorTeal,
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: colorGrid, borderDash: [5, 5] }
                    },
                    x: { grid: { display: false } }
                }
            }
        });
    }

    function renderDailyLineChart(stats) {
        if(!dailyLineChartCanvas) return;
        const ctx = dailyLineChartCanvas.getContext('2d');
        if (dailyLineChartInstance) dailyLineChartInstance.destroy();

        const colorPurple = '#8b5cf6'; 
        const colorGrid = '#e1e7f5';

        dailyLineChartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: stats.days, 
                datasets: [{
                    label: 'Sessions', 
                    data: stats.sessions, 
                    borderColor: colorPurple,
                    backgroundColor: 'rgba(139, 92, 246, 0.1)', 
                    borderWidth: 3,
                    pointBackgroundColor: '#ffffff',
                    pointBorderColor: colorPurple,
                    pointRadius: 5,
                    pointHoverRadius: 7,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: '#152237',
                        padding: 12,
                        displayColors: false,
                        callbacks: {
                            label: function(context) {
                                return context.parsed.y + ' sessions completed';
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: colorGrid, borderDash: [5, 5] },
                        title: { display: true, text: 'Sessions' },
                        ticks: { stepSize: 1, precision: 0 } 
                    },
                    x: {
                        grid: { display: false },
                        title: { display: true, text: 'Day of Week' }
                    }
                }
            }
        });
    }
}

// [PART C: NAVIGATION LOGIC]
function initNavigation() {
    const nav = document.getElementById('site_nav');
    const navBtn = document.getElementById('nav_btn');
    const closeElements = document.querySelectorAll('[data-close]');

    if (!nav || !navBtn) return;

    // Open Nav
    navBtn.addEventListener('click', () => {
        nav.hidden = false;
        setTimeout(() => nav.classList.add('open'), 10);
    });

    // Close Nav
    closeElements.forEach(el => {
        el.addEventListener('click', () => {
            nav.classList.remove('open');
            setTimeout(() => {
                nav.hidden = true;
            }, 300); // Matches CSS transition
        });
    });
}
// [PART D: THEME LOGIC]
function initTheme() {
    const root = document.documentElement;
    const THEME_KEY = "planora-theme";
    const toggleBtn = document.getElementById("darkmode-toggle");

    // 1. Check Local Storage on load
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === "dark") {
        root.classList.add("dark-mode");
    }

    if (!toggleBtn) return;

    // 2. Toggle on click
    toggleBtn.addEventListener("click", () => {
        const isDark = root.classList.toggle("dark-mode");
        localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
        
        // Optional: Animate the icon slightly
        toggleBtn.style.transform = 'scale(0.9)';
        setTimeout(() => toggleBtn.style.transform = 'scale(1)', 150);
    });
}

// === UPDATE THE DOMContentLoaded LISTENER ===
document.addEventListener('DOMContentLoaded', () => {
    initNavigation(); // Existing
    initTheme();      // <--- NEW: Add this line

    if (document.getElementById('timer')) {
        initTimerPage();
    } else if (document.getElementById('weeklyChart')) {
        initAnalyticsPage();
    }
});
