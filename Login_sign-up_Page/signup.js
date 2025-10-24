// 🌙 Dark mode toggle (reuse from login.js if needed)
const toggleBtn = document.getElementById("darkmode-toggle");
if (toggleBtn) {
  toggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
  });
}

// 📝 Signup form validation
const signupForm = document.getElementById("signupForm");
if (signupForm) {
  signupForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    // Basic validation
    if (!name || !email.includes("@") || password.length < 4) {
      alert(
        "⚠️ Please fill all fields correctly. Password must be at least 4 characters."
      );
      return;
    }
    if (password !== confirmPassword) {
      alert("⚠️ Passwords do not match.");
      return;
    }

    // Success feedback (replace with actual signup logic)
    alert(`Welcome, ${name}! Your account has been created.`);
    signupForm.reset();
  });
}

// 🎨 Optional: Add more interactive features as needed
//
// password strength meter, show/hide password, etc.
// Show/hide password
