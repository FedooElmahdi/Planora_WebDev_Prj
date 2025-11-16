/* group.js - Interactive Scheduler Logic */

// 1. SELECT DOM ELEMENTS
const gridContainer = document.getElementById('schedule-grid');
const startDateInput = document.getElementById('startDate');
const toggleBtn = document.getElementById("darkmode-toggle");

// Global variable to track if mouse is held down
let isMouseDown = false;

// 2. DARK MODE LOGIC (Matches your existing logic)
if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
        document.body.classList.toggle("dark-mode");
    });
}

// 3. GRID GENERATION LOGIC
function generateGrid() {
    const startValue = startDateInput.value;

    // Validation: Check if date is picked
    if (!startValue) {
        alert("⚠️ Please select a start date first!");
        return;
    }

    // Clear previous grid (remove the "Set a date..." text)
    gridContainer.innerHTML = "";
    gridContainer.style.alignItems = "flex-start"; // Ensure alignment

    // Define Time Range (9:00 AM to 5:00 PM)
    const hours = [
        "09:00", "10:00", "11:00", "12:00",
        "13:00", "14:00", "15:00", "16:00", "17:00"
    ];

    // --- A. Create Time Labels Column (Left Side) ---
    const timeCol = document.createElement('div');
    timeCol.className = 'day-column time-labels';

    hours.forEach(time => {
        const label = document.createElement('div');
        label.className = 'time-label-slot';
        label.innerText = time;
        timeCol.appendChild(label);
    });
    gridContainer.appendChild(timeCol);


    // --- B. Create 5 Day Columns ---
    let currentDate = new Date(startValue);

    for (let i = 0; i < 5; i++) {
        // Create Column
        const dayCol = document.createElement('div');
        dayCol.className = 'day-column';

        // Create Header (Date Text)
        const header = document.createElement('div');
        header.className = 'grid-header';
        // Format date: "Mon, Oct 25"
        const dateString = currentDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
        header.innerText = dateString;
        dayCol.appendChild(header);

        // Create Slots for this Day
        hours.forEach(time => {
            const slot = document.createElement('div');
            slot.className = 'time-slot';

            // Add Data Attributes for saving later (Database prep)
            slot.dataset.date = currentDate.toISOString().split('T')[0];
            slot.dataset.time = time;

            // --- INTERACTION EVENT LISTENERS ---

            // 1. Mouse Down: Start painting and select this slot
            slot.addEventListener('mousedown', (e) => {
                e.preventDefault(); // Prevent text selection drag
                isMouseDown = true;
                toggleSlot(slot);
            });

            // 2. Mouse Enter: If mouse is down, select this slot
            slot.addEventListener('mouseenter', () => {
                if (isMouseDown) {
                    toggleSlot(slot);
                }
            });

            dayCol.appendChild(slot);
        });

        gridContainer.appendChild(dayCol);

        // Move to next day
        currentDate.setDate(currentDate.getDate() + 1);
    }
}

// 4. HELPER FUNCTIONS

// Toggles the green class
function toggleSlot(element) {
    // You can use .toggle if you want to unselect, 
    // but .add is usually better for painting behavior
    element.classList.toggle('selected');
}

// Global Mouse Up: Stop painting anywhere on screen
document.addEventListener('mouseup', () => {
    isMouseDown = false;
});

// Clear Button Logic
function clearGrid() {
    const slots = document.querySelectorAll('.time-slot');
    slots.forEach(slot => {
        slot.classList.remove('selected');
    });
}

// (Optional) Save Simulation
// Finds the "Save Availability" button by text or adds an ID to it in HTML
const saveBtn = document.querySelector('.btn-group .btn-sm.text-white');
if (saveBtn) {
    saveBtn.addEventListener('click', () => {
        // Count selected slots
        const selected = document.querySelectorAll('.time-slot.selected');
        if (selected.length === 0) {
            alert("Please select some time slots first.");
        } else {
            alert(`Success! Saved ${selected.length} time slots.`);
            // In Backend Phase: Here you would send a JSON list to Java Servlet
        }
    });
}