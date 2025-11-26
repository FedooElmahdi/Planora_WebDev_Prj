const loginForm = document.querySelector("form");
const errorBox = document.getElementById("loginError");

loginForm.addEventListener("submit", function(e) {
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();

    if (!email.includes("@") || password.length < 4) {
        e.preventDefault();
        errorBox.textContent = "Please enter a valid email and password (min 4 characters).";
    }
});/**
 * 
 */
