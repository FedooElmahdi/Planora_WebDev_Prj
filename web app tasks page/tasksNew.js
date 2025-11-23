
const btnAddTask = document.querySelector(".BtnAdd"); 
const btnCancel = document.getElementById('cancel');
const subBtn = document.getElementById('subBut');
let listContainer = document.getElementById('list-container');
let taskForm = document.getElementById("addingTask"); 
let taskName = document.getElementById("taskName"); 
let dueDate = document.getElementById("dueDate");

function showForm()
{
    taskForm.style.display = 'block';
}

function hideFrom()
{
    taskForm.style.display = 'none';
}

btnAddTask.addEventListener('click', showForm);
btnCancel.addEventListener('click', hideFrom);

function addTask()
{
    if(taskName.value === '')
    {
        alert("You Must Enter a Task"); 
    }
    else{
       // const newli = document.createElement("li"); 
        //const taskText = document.createTextNode(inputBox.value);
       // li.appendChild(taskText);
        //listContainer.appendChild(newli);


        

        let li = document.createElement("li"); 
        
        let inpCheck = document.createElement("input"); 
        inpCheck.setAttribute("type", "checkbox"); 
        inpCheck.setAttribute("class", "ui-checkbox");



        let tName = document.createElement("h3"); 
        tName.textContent = (taskName.value);

        let dDate = document.createElement("p"); 
       

        let date = new Date(dueDate.value);
        let formattedDate = date.toLocaleDateString("en-US", { 
            month: "long", 
            day: "numeric", 
            year: "numeric" 
        });
        dDate.textContent = "Due: " + formattedDate;

        let span = document.createElement('span');
        span.textContent = 'x';

        li.appendChild(inpCheck); 
        
       
        li.appendChild(span); 
        

        li.appendChild(tName); 
        li.appendChild(dDate);
     
        let selectedRadio = document.querySelector('input[name="radio"]:checked');
        /*
        if(selectedRadio.value == "Personal")
        {
            //li.style.backgroundColor = "#89A8B2";
            li.style.backgroundColor = "var(--accent-purple-soft)";

        }
        else if(selectedRadio.value == "Work")
        {
            //li.style.backgroundColor = "#B3C8CF";
            li.style.backgroundColor = "var(--accent-blue-soft)";
        }
        else
        {
            //li.style.backgroundColor = "#F1F0E8";
            li.style.backgroundColor = "var(--accent-orange-soft)";
        }*/
        if(selectedRadio.value == "Personal") {
            li.style.backgroundColor = "#f1e9ff"; // purple soft
        }            
        else if(selectedRadio.value == "Work") {
            li.style.backgroundColor = "#e0f2ff"; // blue soft
        } 
        else {
            li.style.backgroundColor = "#fff1e0"; // orange soft
        }


 
        listContainer.appendChild(li); 
       

    }
     
    saveData()
    taskName.value = "";
    dueDate.value = "";
    taskForm.style.display = "none";

}

subBtn.addEventListener('click', addTask);

listContainer.addEventListener("click", function(e){
    if(e.target.tagName === "INPUT"){
        e.target.parentElement.classList.toggle("checked");
        saveData();
    }
    else if(e.target.tagName === "SPAN")
    {
        e.target.parentElement.remove(); 
        saveData()
    }
}, false);



function saveData()
{
    localStorage.setItem("data", listContainer.innerHTML);
}

function showTask(){
    listContainer.innerHTML = localStorage.getItem('data')
}

showTask();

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
})


