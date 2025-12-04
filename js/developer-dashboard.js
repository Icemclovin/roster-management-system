// =======================================================
// DEVELOPER DASHBOARD – VOLLEDIG DATABASE GESTUURD
// =======================================================

// ✔ BELANGRIJK: juiste API map!
const API_BASE = "/roster-management-system-main/api/";



let devUser = null;

document.addEventListener("DOMContentLoaded", initDeveloperDashboard);

function initDeveloperDashboard() {
    devUser = JSON.parse(localStorage.getItem("user"));

    // Alleen developers mogen hier komen
    if (!devUser || devUser.role !== "developer") {
        window.location.href = "login.html";
        return;
    }

    loadRecentCompanies();
    loadAllCompanies();
    loadAllUsers();
    loadActivityLog();

    showSection("dashboard");
}



// =======================================================
// NAVIGATIE
// =======================================================
function showSection(sectionId) {
    document.querySelectorAll(".section").forEach(sec =>
        sec.classList.add("hidden")
    );

    const target = document.getElementById(sectionId);
    if (target) target.classList.remove("hidden");

    document.querySelectorAll(".sidebar-nav a").forEach(a =>
        a.classList.remove("active")
    );

    const activeLink = document.getElementById("nav-" + sectionId);
    if (activeLink) activeLink.classList.add("active");
}



// =======================================================
// 1. RECENTE BEDRIJVEN (dashboard)
// =======================================================
async function loadRecentCompanies() {
    const tbody = document.getElementById("recentCompaniesBody");
    if (!tbody) return;

    tbody.innerHTML = "";

    try {
        const res = await fetch(API_BASE + "companies.php");
        const companies = await res.json();

        companies.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

        const recent = companies.slice(0, 5);

        if (!recent.length) {
            tbody.innerHTML = `<tr><td colspan="4">Geen bedrijven gevonden</td></tr>`;
            return;
        }

        recent.forEach(c => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td><strong>${escapeHtml(c.name)}</strong></td>
                <td>${escapeHtml(c.admin_name || "")}</td>
                <td>${c.employees_count ?? 0}</td>
                <td>${formatDate(c.created_at)}</td>
            `;
            tbody.appendChild(tr);
        });

    } catch (err) {
        console.error(err);
        tbody.innerHTML = `<tr><td colspan="4">Fout bij laden</td></tr>`;
    }
}



// =======================================================
// 2. ALLE BEDRIJVEN
// =======================================================
let allCompanies = [];

async function loadAllCompanies() {
    const tbody = document.getElementById("allCompaniesBody");
    if (!tbody) return;

    tbody.innerHTML = "";

    try {
        const res = await fetch(API_BASE + "companies.php");
        allCompanies = await res.json();
        renderAllCompanies();

    } catch (err) {
        console.error(err);
        tbody.innerHTML = `<tr><td colspan="6">Fout bij laden</td></tr>`;
    }
}

function renderAllCompanies() {
    const tbody = document.getElementById("allCompaniesBody");
    if (!tbody) return;

    tbody.innerHTML = "";

    if (!allCompanies.length) {
        tbody.innerHTML = `<tr><td colspan="6">Geen bedrijven gevonden</td></tr>`;
        return;
    }

    allCompanies.forEach(c => {
        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td><strong>${escapeHtml(c.name)}</strong></td>
            <td>${escapeHtml(c.admin_name ?? "")}</td>
            <td>${escapeHtml(c.admin_email ?? "")}</td>
            <td>${c.employees_count ?? 0}</td>
            <td><span class="badge badge-success">${c.status || "active"}</span></td>
            <td>
                <div style="display:flex;gap:0.5rem;">
                    <button class="btn-secondary btn-sm" onclick="editCompany(${c.id})">Bewerken</button>
                    <button class="btn-secondary btn-sm" style="color:var(--error-color);" onclick="deleteCompany(${c.id})">Verwijderen</button>
                </div>
            </td>
        `;

        tbody.appendChild(tr);
    });
}



// ========== Bewerken ==========
async function editCompany(id) {
    const c = allCompanies.find(x => x.id === id);
    if (!c) return alert("Bedrijf niet gevonden");

    const name = prompt("Bedrijfsnaam:", c.name);
    if (name === null || name.trim() === "") return;

    const admin = prompt("Beheerder naam:", c.admin_name ?? "");
    if (admin === null) return;

    const email = prompt("Beheerder email:", c.admin_email ?? "");
    if (email === null) return;

    try {
        const res = await fetch(API_BASE + "companies.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                update: true,
                id,
                name,
                admin_name: admin,
                admin_email: email
            })
        });

        const json = await res.json();

        if (!json.success) {
            alert(json.error || "Kan bedrijf niet updaten");
            return;
        }

        // frontend updaten
        c.name = name;
        c.admin_name = admin;
        c.admin_email = email;

        renderAllCompanies();
        loadRecentCompanies();

        alert("Bedrijf bijgewerkt.");

    } catch (err) {
        console.error(err);
        alert("Serverfout bij bewerken.");
    }
}



// ========== Verwijderen ==========
async function deleteCompany(id) {
    if (!confirm("Bedrijf verwijderen?")) return;

    try {
        const res = await fetch(API_BASE + "companies.php?id=" + id, {
            method: "DELETE"
        });

        const json = await res.json();

        if (!json.success) return alert(json.error || "Kan niet verwijderen");

        allCompanies = allCompanies.filter(c => c.id !== id);

        renderAllCompanies();
        loadRecentCompanies();

        alert("Bedrijf verwijderd.");

    } catch (err) {
        console.error(err);
        alert("Serverfout bij verwijderen.");
    }
}



// ========== Toevoegen ==========
async function openAddCompanyModal() {
    const name = prompt("Bedrijfsnaam:");
    if (!name) return;

    const admin = prompt("Beheerder naam:") || "";
    const email = prompt("Beheerder email:") || "";

    try {
        const res = await fetch(API_BASE + "companies.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name,
                admin_name: admin,
                admin_email: email
            })
        });

        const json = await res.json();

        if (!json.success) {
            alert(json.error || "Fout bij toevoegen bedrijf");
            return;
        }

        await loadAllCompanies();
        await loadRecentCompanies();

        alert("Bedrijf toegevoegd!");

    } catch (err) {
        console.error(err);
        alert("Serverfout bij toevoegen.");
    }
}

window.openAddCompanyModal = openAddCompanyModal;



// =======================================================
// USERS
// =======================================================
async function loadAllUsers() {
    const tbody = document.getElementById("allUsersBody");
    if (!tbody) return;

    tbody.innerHTML = "";

    try {
        const res = await fetch(API_BASE + "users.php?all=true");
        const users = await res.json();

        if (!users.length) {
            tbody.innerHTML = `<tr><td colspan="5">Geen gebruikers gevonden</td></tr>`;
            return;
        }

        users.forEach(u => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${escapeHtml(u.name)}</td>
                <td>${escapeHtml(u.email)}</td>
                <td>${escapeHtml(u.role)}</td>
                <td>${u.company_id ?? "-"}</td>
                <td>${formatDate(u.created_at)}</td>
            `;
            tbody.appendChild(tr);
        });

    } catch (err) {
        console.error(err);
        tbody.innerHTML = `<tr><td colspan="5">Fout bij laden gebruikers</td></tr>`;
    }
}



// =======================================================
// LOG
// =======================================================
function loadActivityLog() {
    const ul = document.getElementById("devActivityBody");
    if (!ul) return;

    ul.innerHTML = `
        <li>Developer dashboard gestart</li>
        <li>Bedrijven geladen uit database</li>
        <li>Gebruikerslijst bijgewerkt</li>
    `;
}



// =======================================================
// HELPERS
// =======================================================
function escapeHtml(str) {
    if (!str) return "";
    return str.replace(/[&<>"']/g, m =>
        ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m])
    );
}

function formatDate(d) {
    if (!d) return "";
    const date = new Date(d);
    return isNaN(date) ? d : date.toLocaleDateString("nl-NL");
}
