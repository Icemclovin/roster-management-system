// =======================================================
// EMPLOYEE DASHBOARD – DATABASE GEKOPPELD
// =======================================================

const API_BASE = "/roster-management-system-main/api/";
let user = null;

// ---------------------------------------
// INIT
// ---------------------------------------
document.addEventListener("DOMContentLoaded", initEmployeeDashboard);

function initEmployeeDashboard() {
    user = JSON.parse(localStorage.getItem("user"));

    if (!user || user.role !== "employee") {
        window.location.href = "login.html";
        return;
    }

    loadEmployeeInfo();
    loadEmployeeShifts();
    loadSickReports();

    showSection("dashboard");
}



// =======================================================
// NAVIGATIE
// =======================================================
function showSection(sectionId) {
    document.querySelectorAll(".section").forEach(sec =>
        sec.classList.add("hidden")
    );
    document.getElementById(sectionId).classList.remove("hidden");

    document.querySelectorAll(".sidebar-nav a").forEach(a =>
        a.classList.remove("active")
    );

    const active = document.getElementById("nav-" + sectionId);
    if (active) active.classList.add("active");
}



// =======================================================
// 1. MEDEWERKER INFO OPHALEN
// =======================================================
async function loadEmployeeInfo() {
    const res = await fetch(API_BASE + "users.php?id=" + user.id);
    const data = await res.json();

    document.getElementById("employeeName").textContent = data.name;
    document.getElementById("employeeEmail").textContent = data.email;
    document.getElementById("employeeRole").textContent = "Werknemer";
}



// =======================================================
// 2. DIENSTEN OPHALEN
// =======================================================
async function loadEmployeeShifts() {
    const res = await fetch(API_BASE + "shifts.php?user_id=" + user.id);
    const shifts = await res.json();

    const tbody = document.getElementById("employeeShiftsBody");
    tbody.innerHTML = "";

    if (!shifts.length) {
        tbody.innerHTML = `<tr><td colspan="3">Geen diensten gepland</td></tr>`;
        return;
    }

    shifts.forEach(s => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${formatDate(s.shift_date)}</td>
            <td>${s.start_time.slice(0, 5)} - ${s.end_time.slice(0, 5)}</td>
            <td>${s.role ?? "-"}</td>
        `;
        tbody.appendChild(tr);
    });
}



// =======================================================
// 3. ZIEKMELDINGEN OPHALEN
// =======================================================
async function loadSickReports() {
    const res = await fetch(API_BASE + "sick_reports.php?user_id=" + user.id);
    const reports = await res.json();

    const tbody = document.getElementById("employeeSickBody");
    tbody.innerHTML = "";

    if (!reports.length) {
        tbody.innerHTML = `<tr><td colspan="4">Geen ziekmeldingen gevonden</td></tr>`;
        return;
    }

    reports.forEach(r => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${formatDate(r.start_date)}</td>
            <td>${r.end_date ? formatDate(r.end_date) : "-"}</td>
            <td>${r.status === "sick" ? "Ziek" : "Hersteld"}</td>
            <td>${r.note || "-"}</td>
        `;
        tbody.appendChild(tr);
    });
}



// =======================================================
// 4. ZIEKMELDEN
// =======================================================
async function reportSick() {
    const note = prompt("Opmerking (optioneel):");

    const res = await fetch(API_BASE + "sick_reports.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            company_id: user.company_id,
            user_id: user.id,
            start_date: new Date().toISOString().split("T")[0],
            note: note || "",
            status: "sick"
        })
    });

    const json = await res.json();

    if (!json.success) {
        alert(json.error || "Fout bij ziekmelden.");
        return;
    }

    alert("Ziekmelding geregistreerd.");
    loadSickReports();
}



// =======================================================
// 5. HERSTEL MELDEN
// =======================================================
async function reportRecovered() {
    const res = await fetch(API_BASE + "sick_reports.php?user_id=" + user.id);
    const reports = await res.json();

    const active = reports.find(r => r.status === "sick");

    if (!active) {
        alert("Je hebt geen actieve ziekmelding.");
        return;
    }

    const note = prompt("Opmerking (optioneel):", active.note || "");

    const update = await fetch(API_BASE + "sick_reports.php", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            id: active.id,
            end_date: new Date().toISOString().split("T")[0],
            note: note || "",
            status: "recovered"
        })
    });

    const json = await update.json();

    if (!json.success) {
        alert(json.error || "Herstelmelding mislukt.");
        return;
    }

    alert("Herstel geregistreerd.");
    loadSickReports();
}



// =======================================================
// HELPERS
// =======================================================
function formatDate(d) {
    const date = new Date(d);
    return isNaN(date) ? d : date.toLocaleDateString("nl-NL");
}

window.reportSick = reportSick;
window.reportRecovered = reportRecovered;
