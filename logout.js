import { supabase } from "./supabase.js";

const logoutBtn = document.getElementById("logoutBtn");

async function checkLogin() {
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
        logoutBtn.style.display = "inline-block";
    }
}

logoutBtn.addEventListener("click", async () => {
    logoutBtn.textContent = "Logging out...";

    const { error } = await supabase.auth.signOut();

    if (error) {
        logoutBtn.textContent = "Logout";
        alert(error.message);
        return;
    }

    window.location.href = "login.html";
});

checkLogin();