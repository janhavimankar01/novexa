import { supabase } from "./supabase.js";

const signupForm = document.getElementById("signupForm");
const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");
const resendBtn = document.getElementById("resendBtn");

// STUDENT SIGNUP
signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value;

    message.textContent = "Creating account...";

    const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                full_name: fullName
            }
        }
    });

    if (error) {
        message.textContent = error.message;
    } else {
        message.textContent =
            "Account created! Please confirm your email.";
        signupForm.reset();
    }
});

// LOGIN
loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    message.textContent = "Logging in...";

    const { error } = await supabase.auth.signInWithPassword({
        email,
        password
    });

    if (error) {
        message.textContent = error.message;
        return;
    }

    message.textContent = "Login successful! Redirecting...";

    window.location.href = "index.html";
});

// RESEND CONFIRMATION EMAIL
resendBtn.addEventListener("click", async () => {
    const email = document.getElementById("loginEmail").value.trim();

    if (!email) {
        message.textContent =
            "Please enter your email in the Login Email field.";
        return;
    }

    message.textContent = "Sending confirmation email...";

    const { error } = await supabase.auth.resend({
        type: "signup",
        email
    });

    if (error) {
        message.textContent = error.message;
    } else {
        message.textContent =
            "Confirmation email sent! Check your Gmail.";
    }
});