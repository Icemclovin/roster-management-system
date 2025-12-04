// ===========================
// AUTH.JS – Login & Register
// ===========================

const API_BASE = "/roster-management-system-main/api/";



// Opslaan in localStorage
function saveUserSession(user) {
    localStorage.setItem("user", JSON.stringify(user));
}

// Ophalen
function getUserSession() {
    return JSON.parse(localStorage.getItem("user"));
}

// Uitloggen
function logout() {
    localStorage.removeItem("user");
    window.location.href = "login.html";
}

// --------------------------------------------
// LOGIN
// --------------------------------------------
async function login(event) {
    event.preventDefault();

    const email = document.querySelector("#email").value.trim();
    const password = document.querySelector("#password").value;

    if (!email || !password) {
        alert("Vul alle velden in!");
        return;
    }

    const response = await fetch(API_BASE + "login.php", {
        method: "POST",
        body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (!data.success) {
        alert(data.error || "Login mislukt.");
        return;
    }

    saveUserSession(data.user);

    // ROUTING
    switch (data.user.role) {
        case "developer":
            window.location.href = "developer-dashboard.html";
            break;
        case "employer":
            window.location.href = "employer-dashboard.html";
            break;
        default:
            window.location.href = "employee-dashboard.html";
    }
}

// --------------------------------------------
// REGISTER
// --------------------------------------------
async function registerUser(event) {
    event.preventDefault();

    const name = document.querySelector("#name").value.trim();
    const email = document.querySelector("#email").value.trim();
    const password = document.querySelector("#password").value;

    if (!name || !email || !password) {
        alert("Vul alle velden in!");
        return;
    }

    const response = await fetch(API_BASE + "register.php", {
        method: "POST",
        body: JSON.stringify({
            name,
            email,
            password,
            role: "employee"
        })
    });

    const data = await response.json();

    if (!data.success) {
        alert(data.error || "Registratie mislukt.");
        return;
    }

    alert("Account succesvol aangemaakt!");
    window.location.href = "login.html";
}

window.login = login;
window.registerUser = registerUser;
window.logout = logout;
