const btnAddTask = document.querySelector(".BtnAdd"); 
const btnCancel = document.getElementById('cancel');
const subBtn = document.getElementById('subBut');
let listContainer = document.getElementById('list-container');
let taskForm = document.getElementById("addingTask"); 
let taskName = document.getElementById("taskName"); 
let dueDate = document.getElementById("dueDate");

// Base URL for API calls
const API_BASE = 'http://localhost:8080/PlanoraTrying/tasks';

function showForm() {
    taskForm.style.display = 'block';
}

function hideForm() {
    taskForm.style.display = 'none';
    taskName.value = "";
    dueDate.value = "";
}

btnAddTask.addEventListener('click', showForm);
btnCancel.addEventListener('click', hideForm);

// Load tasks from backend when page loads
document.addEventListener('DOMContentLoaded', function() {
    loadTasksFromBackend();
    initNavigation();
    initTheme();
});

// Fetch tasks from backend
async function loadTasksFromBackend() {
    try {
        const response = await fetch(API_BASE);
        if (!response.ok) throw new Error('Failed to fetch tasks');
        
        const tasks = await response.json();
        renderTasks(tasks);
    } catch (error) {
        console.error('Error loading tasks:', error);
        // Fallback to local storage if backend fails
        showTask();
    }
}

// Render tasks from backend data
function renderTasks(tasks) {
    listContainer.innerHTML = '';
    
    tasks.forEach(task => {
        createTaskElement(task);
    });
}

// Create task element from task data
function createTaskElement(task) {
    const li = document.createElement("li"); 
    
    const inpCheck = document.createElement("input"); 
    inpCheck.setAttribute("type", "checkbox"); 
    inpCheck.setAttribute("class", "ui-checkbox");
    inpCheck.checked = task.status === 'done';
    inpCheck.dataset.taskId = task.id;

    const tName = document.createElement("h3"); 
    tName.textContent = task.title;

    const dDate = document.createElement("p"); 
    const date = new Date(task.dueDate);
    const formattedDate = date.toLocaleDateString("en-US", { 
        month: "long", 
        day: "numeric", 
        year: "numeric" 
    });
    dDate.textContent = "Due: " + formattedDate;

    const span = document.createElement('span');
    span.textContent = 'x';
    span.dataset.taskId = task.id;

    li.appendChild(inpCheck); 
    li.appendChild(span); 
    li.appendChild(tName); 
    li.appendChild(dDate);
    
    // Set background color based on category
    if(task.category === "personal") {
        li.style.backgroundColor = "#f1e9ff";
    } else if(task.category === "work") {
        li.style.backgroundColor = "#e0f2ff";
    } else {
        li.style.backgroundColor = "#fff1e0";
    }

    // Add checked class if task is done
    if(task.status === 'done') {
        li.classList.add("checked");
    }
    
    listContainer.appendChild(li); 
}

// Add new task to backend
async function addTask(event) {
    event.preventDefault();
    
    if(taskName.value === '') {
        alert("You Must Enter a Task"); 
        return;
    }

    const selectedRadio = document.querySelector('input[name="radio"]:checked');
    
    // Format the date properly for Java LocalDate
    const dueDateValue = dueDate.value; // This is in YYYY-MM-DD format
    console.log('Due date value:', dueDateValue); // Debug log
    
    const newTask = {
        title: taskName.value,
        dueDate: dueDateValue, // Send as YYYY-MM-DD string
        status: 'pending',
        category: selectedRadio.value.toLowerCase()
    };

    console.log('Sending task:', newTask); // Debug log

    try {
        const response = await fetch(API_BASE, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(newTask)
        });

        if (!response.ok) throw new Error('Failed to create task');
        
        const result = await response.json();
        console.log('Task created:', result);
        
        // Reload tasks from backend
        loadTasksFromBackend();
        hideForm();
        
    } catch (error) {
        console.error('Error creating task:', error);
        alert('Failed to create task. Please try again.');
    }
}

// Update task status (toggle complete/incomplete)
async function updateTaskStatus(taskId, isCompleted) {
    try {
        // First get the current task
        const taskResponse = await fetch(`${API_BASE}/${taskId}`);
        if (!taskResponse.ok) throw new Error('Failed to fetch task');
        
        const task = await taskResponse.json();
        
        // Update the status
        task.status = isCompleted ? 'done' : 'pending';
        
        const updateResponse = await fetch(`${API_BASE}/${taskId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(task)
        });

        if (!updateResponse.ok) throw new Error('Failed to update task');
        
    } catch (error) {
        console.error('Error updating task:', error);
    }
}

// Delete task from backend
async function deleteTask(taskId) {
    try {
        const response = await fetch(`${API_BASE}/${taskId}`, {
            method: 'DELETE'
        });

        if (!response.ok) throw new Error('Failed to delete task');
        
        console.log('Task deleted successfully');
        
    } catch (error) {
        console.error('Error deleting task:', error);
        alert('Failed to delete task. Please try again.');
    }
}

// Event listener for task actions
listContainer.addEventListener("click", function(e) {
    const taskId = e.target.dataset.taskId;
    
    if(e.target.tagName === "INPUT" && taskId) {
        const isChecked = e.target.checked;
        e.target.parentElement.classList.toggle("checked", isChecked);
        updateTaskStatus(parseInt(taskId), isChecked);
    }
    else if(e.target.tagName === "SPAN" && taskId) {
        if(confirm('Are you sure you want to delete this task?')) {
            deleteTask(parseInt(taskId));
            e.target.parentElement.remove();
        }
    }
}, false);

// Local storage functions (fallback)
function saveData() {
    localStorage.setItem("data", listContainer.innerHTML);
}

function showTask() {
    listContainer.innerHTML = localStorage.getItem('data') || '';
}

// Navigation and Theme functions (keep your existing ones)
function initNavigation() {
    const nav = document.getElementById('site_nav');
    const navBtn = document.getElementById('nav_btn');
    const closeElements = document.querySelectorAll('[data-close]');

    if (!nav || !navBtn) return;

    navBtn.addEventListener('click', () => {
        nav.hidden = false;
        setTimeout(() => nav.classList.add('open'), 10);
    });

    closeElements.forEach(el => {
        el.addEventListener('click', () => {
            nav.classList.remove('open');
            setTimeout(() => {
                nav.hidden = true;
            }, 300);
        });
    });
}

function initTheme() {
    const root = document.documentElement;
    const THEME_KEY = "planora-theme";
    const toggleBtn = document.getElementById("darkmode-toggle");

    const stored = localStorage.getItem(THEME_KEY);
    if (stored === "dark") {
        root.classList.add("dark-mode");
    }

    if (!toggleBtn) return;

    toggleBtn.addEventListener("click", () => {
        const isDark = root.classList.toggle("dark-mode");
        localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
        toggleBtn.style.transform = 'scale(0.9)';
        setTimeout(() => toggleBtn.style.transform = 'scale(1)', 150);
    });
}

// Update event listener
subBtn.addEventListener('click', addTask);
