// Function to save session data to localStorage
function saveSessionData() {
    // Get today's date in YYYY-MM-DD format
    const today = new Date().toISOString().split('T')[0];
    
    // Get existing data or initialize empty object
    const focusData = JSON.parse(localStorage.getItem('focusAnalytics')) || {};
    
    // Initialize today's data if it doesn't exist
    if (!focusData[today]) {
        focusData[today] = { sessions: 0, focusTime: 0, tasks: 0 };
    }
    
    // Increment session count
    focusData[today].sessions += 1;
    
    // Add focus time (in minutes)
    focusData[today].focusTime += FOCUS_TIME / 60;
    
    // For tasks, we'll assume each session completes one task
    // You could modify this to track actual tasks if needed
    focusData[today].tasks += 1;
    
    // Save back to localStorage
    localStorage.setItem('focusAnalytics', JSON.stringify(focusData));
}





///////////////////////////
// Timer Finished - Handles completion of focus/break sessions
function timerFinished() {
    pauseTimer();
    
    if (isFocusMode) {
        // Focus session completed
        sessionsCompleted++;
        totalFocusTime += FOCUS_TIME / 60;
        
        // Save session data to localStorage for analytics
        saveSessionData();
        
        // Update displays
        sessionCountDisplay.textContent = sessionsCompleted;
        totalTimeDisplay.textContent = `${totalFocusTime} min`;
        
        // Switch to break mode
        isFocusMode = false;
        timeLeft = BREAK_TIME;
        
        alert('Focus session complete! Time for a break. If you would like to skip the 5 minute break, press restart.');
    } else {
        // Break session completed - switch back to focus mode
        isFocusMode = true;
        FOCUS_TIME = (parseInt(focusTimeInput.value) || 25) * 60;
        timeLeft = FOCUS_TIME;
        alert('Break over! Ready to focus again?');
    }
    
    updateDisplay();
    updateButtonStates();
    updateProgressRing(100);
}

////////////////////////////////////////
// Add this function to Focus.js
function saveSessionData() {
    // For now, we'll just use demo data
    // In a real app, you would save actual session data here
    console.log("Session completed! Data would be saved here.");
    
    // Example of what you might save later:
    // const today = new Date().toLocaleDateString();
    // Save session count, focus time, etc. to localStorage
}


function timerFinished() {
    pauseTimer();
    
    if (isFocusMode) {
        // Focus session completed
        sessionsCompleted++;
        totalFocusTime += FOCUS_TIME / 60;
        
        // Save data for analytics
        saveSessionData();
        
        // ... rest of your existing code
    }
    // ... rest of your existing code
}