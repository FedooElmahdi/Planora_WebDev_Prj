const btnAddTask = document.querySelector(".BtnAdd");
const btnCancel = document.getElementById('cancel');
const subBtn = document.getElementById('subBut');
let listContainer = document.getElementById('list-container');
let taskForm = document.getElementById("addingTask");
let taskName = document.getElementById("taskName");
let dueDate = document.getElementById("dueDate");

// Base URL for your API - UPDATE THIS WITH YOUR ACTUAL CONTEXT PATH
const API_BASE = 'http://localhost:8080/PlanoraToday'; // Change this!

function showForm() {
   taskForm.style.display = 'block';
}

function hideFrom() {
   taskForm.style.display = 'none';
}

btnAddTask.addEventListener('click', showForm);
btnCancel.addEventListener('click', hideFrom);

// Load tasks from backend when page loads
document.addEventListener('DOMContentLoaded', function() {
   // Check if user is authenticated
   checkAuthentication();
   loadTasksFromServer();
   initNavigation();
   initTheme();
});

// Check if user is authenticated
function checkAuthentication() {
    fetch(API_BASE + '/tasks')
        .then(function(response) {
            if (response.status === 401) {
                // Redirect to login if not authenticated
                window.location.href = '../HTML/log.html';
                throw new Error('User not authenticated');
            }
            return response;
        })
        .catch(function(error) {
            if (error.message !== 'User not authenticated') {
                console.error('Authentication check failed:', error);
            }
        });
}

// Load tasks from backend API
function loadTasksFromServer() {
   fetch(API_BASE + '/tasks')
       .then(function(response) {
           if (response.status === 401) {
               window.location.href = '../HTML/log.html';
               return;
           }
           if (!response.ok) {
               throw new Error('Failed to load tasks');
           }
           return response.json();
       })
       .then(function(tasks) {
           displayTasks(tasks);
       })
       .catch(function(error) {
           if (error.message !== 'User not authenticated') {
               console.error('Error loading tasks:', error);
               alert('Failed to load tasks from server');
           }
       });
}

// Display tasks in the UI
function displayTasks(tasks) {
   listContainer.innerHTML = '';
  
   tasks.forEach(function(task) {
       let li = document.createElement("li");
      
       let inpCheck = document.createElement("input");
       inpCheck.setAttribute("type", "checkbox");
       inpCheck.setAttribute("class", "ui-checkbox");
       inpCheck.checked = task.status === 'done';
       inpCheck.dataset.taskId = task.task_id;
       
       let tName = document.createElement("h3");
       tName.textContent = task.title;
       
       let dDate = document.createElement("p");
       let date = new Date(task.due_date);
       let formattedDate = date.toLocaleDateString("en-US", {
           month: "long",
           day: "numeric",
           year: "numeric"
       });
       dDate.textContent = "Due: " + formattedDate;
       
       let span = document.createElement('span');
       span.textContent = 'x';
       span.dataset.taskId = task.task_id;
       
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
   });
}

// Add new task to backend
function addTask(event) {
   event.preventDefault();
  
   if(taskName.value === '') {
       alert("You Must Enter a Task");
       return;
   }
   
   var selectedRadio = document.querySelector('input[name="radio"]:checked');
  
   var newTask = {
       title: taskName.value,
       due_date: dueDate.value,
       status: 'pending',
       category: selectedRadio.value.toLowerCase()
   };

   fetch(API_BASE + '/tasks', {
       method: 'POST',
       headers: {
           'Content-Type': 'application/json',
       },
       body: JSON.stringify(newTask)
   })
   .then(function(response) {
       if (response.status === 401) {
           window.location.href = '../HTML/log.html';
           return;
       }
       if (!response.ok) {
           throw new Error('Failed to create task');
       }
       return response.json();
   })
   .then(function() {
       // Reload tasks from server
       loadTasksFromServer();
      
       // Reset form
       taskName.value = "";
       dueDate.value = "";
       taskForm.style.display = "none";
   })
   .catch(function(error) {
       if (error.message !== 'User not authenticated') {
           console.error('Error adding task:', error);
           alert('Failed to add task to server');
       }
   });
}

// Update task status (toggle complete/incomplete)
function updateTaskStatus(taskId, isCompleted) {
   // First get the current task data
   fetch(API_BASE + '/tasks')
       .then(function(response) {
           if (response.status === 401) {
               window.location.href = '../HTML/log.html';
               return;
           }
           if (!response.ok) throw new Error('Failed to get tasks');
           return response.json();
       })
       .then(function(tasks) {
           var taskToUpdate = tasks.find(function(task) {
               return task.task_id === taskId;
           });
          
           if (!taskToUpdate) throw new Error('Task not found');
          
           // Update the status
           taskToUpdate.status = isCompleted ? 'done' : 'pending';
          
           // Send update to server
           return fetch(API_BASE + '/tasks/' + taskId, {
               method: 'PUT',
               headers: {
                   'Content-Type': 'application/json',
               },
               body: JSON.stringify(taskToUpdate)
           });
       })
       .then(function(updateResponse) {
           if (updateResponse && updateResponse.status === 401) {
               window.location.href = '../HTML/log.html';
               return;
           }
           if (updateResponse && !updateResponse.ok) {
               throw new Error('Failed to update task');
           }
       })
       .catch(function(error) {
           if (error.message !== 'User not authenticated') {
               console.error('Error updating task:', error);
               alert('Failed to update task status');
           }
       });
}

// Delete task from backend
function deleteTask(taskId) {
   if (!confirm('Are you sure you want to delete this task?')) {
       return;
   }
   
   fetch(API_BASE + '/tasks/' + taskId, {
       method: 'DELETE'
   })
   .then(function(response) {
       if (response.status === 401) {
           window.location.href = '../HTML/log.html';
           return;
       }
       if (!response.ok) {
           throw new Error('Failed to delete task');
       }
       // Reload tasks from server
       loadTasksFromServer();
   })
   .catch(function(error) {
       if (error.message !== 'User not authenticated') {
           console.error('Error deleting task:', error);
           alert('Failed to delete task from server');
       }
   });
}

// Event listener for task actions (checkboxes and delete buttons)
listContainer.addEventListener("click", function(e) {
   var taskId = e.target.dataset.taskId;
  
   if(!taskId) return;
  
   if(e.target.tagName === "INPUT") {
       var isChecked = e.target.checked;
       e.target.parentElement.classList.toggle("checked", isChecked);
       updateTaskStatus(parseInt(taskId), isChecked);
   }
   else if(e.target.tagName === "SPAN") {
       deleteTask(parseInt(taskId));
   }
});

// Update the form submission
subBtn.addEventListener('click', addTask);

// Keep your existing navigation and theme functions as they are
function initNavigation() {
   const nav = document.getElementById('site_nav');
   const navBtn = document.getElementById('nav_btn');
   const closeElements = document.querySelectorAll('[data-close]');
   
   if (!nav || !navBtn) return;
   
   navBtn.addEventListener('click', function() {
       nav.hidden = false;
       setTimeout(function() {
           nav.classList.add('open');
       }, 10);
   });
   
   closeElements.forEach(function(el) {
       el.addEventListener('click', function() {
           nav.classList.remove('open');
           setTimeout(function() {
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
   
   toggleBtn.addEventListener("click", function() {
       const isDark = root.classList.toggle("dark-mode");
       localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
      
       toggleBtn.style.transform = 'scale(0.9)';
       setTimeout(function() {
           toggleBtn.style.transform = 'scale(1)';
       }, 150);
   });
}
