document.addEventListener("DOMContentLoaded", function() {
    const form = document.getElementById("signupForm");
    
    if (!form) return; // Safety check

    form.addEventListener("submit", function(event) {
        
        // 1. Get the password
        const passwordInput = document.getElementById("password");
        const password = passwordInput.value;

        // 2. Validate Strength
        if (password.length < 4) {
             // ERROR FOUND: STOP the form
            alert("Password must be at least 4 characters.");
            event.preventDefault(); 
            return;
        }

        // 3. NO ERROR? 
        // Do NOTHING. Let the browser submit the form to "../signup" automatically.
    });
});/**
 * 
 */
