document.addEventListener("DOMContentLoaded", function () {

  /* Global Navbar */
  const brandBtn = document.getElementById("brand_menu");
  const nav = document.getElementById("site_nav");

  if (brandBtn && nav) {
    const backdrop = nav.querySelector(".nav-backdrop");
    const closeBtns = nav.querySelectorAll("[data-close]");
    const links = nav.querySelectorAll(".nav-link[data-href]");

    function openNav() {
      nav.hidden = false;
      requestAnimationFrame(function () { nav.classList.add("open"); });
      brandBtn.setAttribute("aria-expanded", "true");
      const first = nav.querySelector(".nav-link");
      if (first) first.focus();
    }

    function closeNav() {
      nav.classList.remove("open");
      brandBtn.setAttribute("aria-expanded", "false");
      setTimeout(function () { nav.hidden = true; }, 180);
      brandBtn.focus();
    }

    brandBtn.addEventListener("click", function () {
      if (nav.hidden) openNav(); else closeNav();
    });

    if (backdrop) backdrop.addEventListener("click", closeNav);
    closeBtns.forEach(function (b) { b.addEventListener("click", closeNav); });

    links.forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        const href = a.getAttribute("data-href");
        if (href) window.location.href = href;
      });
    });
  }
})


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



