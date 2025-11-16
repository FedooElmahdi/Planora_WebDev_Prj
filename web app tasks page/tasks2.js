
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
        if(selectedRadio.value == "Personal")
        {
            li.style.backgroundColor = "#89A8B2";

        }
        else if(selectedRadio.value == "Work")
        {
            li.style.backgroundColor = "#B3C8CF";
        }

        else
        {
            li.style.backgroundColor = "#F1F0E8";
        }

 
        listContainer.appendChild(li); 
       

    }
     
    saveData()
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


