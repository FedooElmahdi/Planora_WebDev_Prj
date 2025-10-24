// ============================================
// PLANORA - JavaScript
// Author: Fedaa Elmahdi
// Description: Handles dark mode toggle & form validation
// ============================================

// 🌙 Toggle Dark Mode
const toggleBtn = document.getElementById('darkmode-toggle');

toggleBtn.addEventListener('click', () => {
  document.body.classList.toggle('dark-mode');
});
// 🧠 Basic Form Validation
const loginForm = document.getElementById('loginForm');

loginForm.addEventListener('submit', e => {
  e.preventDefault();

  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();

  if (!email.includes('@') || password.length < 4) {
    alert("⚠️ Please enter a valid email and password (min 4 characters).");
  } else {
    alert(`Welcome back, ${email.split('@')[0]}!`);
  }
});
