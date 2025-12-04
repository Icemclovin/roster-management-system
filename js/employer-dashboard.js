// ====================================================================
// EMPLOYER DASHBOARD – COMPLETELY DATABASE DRIVEN
// ====================================================================

// LET OP: correcte pad naar jouw API map!
const API_BASE = "/roster-management-system-main/api/";
let user = null;
let currentWeek = getISOWeek(new Date());

// Init
document.addEventListener("DOMContentLoaded", initEmployerDashboard);

function initEmployerDashboard() {
    user = JSON.parse(localStorage.getItem("user"));

    if (!user || user.role !== "employer") {
        window.location.href = "login.html";
        return;
    }

    loadCompanyInfo();
    loadDashboardCounters();
    loadUpcomingShifts();
    loadRecentActivity();
    loadEmployeesTable();
    loadWeeklySchedule();
    loadSickReports();

    showSection("dashboard");
}



// ====================================================================
// NAVIGATION
// ====================================================================
function showSection(sectionId) {
    document.querySelectorAll(".section").forEach(s =>
        s.classList.add("hidden")
    );
    const section = document.getElementById(sectionId);
    if (section) section.classList.remove("hidden");

    document.querySelectorAll(".sidebar-nav a").forEach(a =>
        a.classList.remove("active")
    );
    const nav = document.getElementById("nav-" + sectionId);
    if (nav) nav.classList.add("active");
}



// ====================================================================
// 1. COMPANY INFO
// ====================================================================
async function loadCompanyInfo() {
    try {
        const res = await fetch(API_BASE + "companies.php");
        const companies = await res.json();

        const company = companies.find(c => c.id == user.company_id) || companies[0];

        const nameEl = document.getElementById("companyName");
        const adminEl = document.getElementById("companyAdmin");
        const emailEl = document.getElementById("companyEmail");

        if (nameEl) nameEl.textContent = company?.name || "Onbekend bedrijf";
        if (adminEl) adminEl.textContent = company?.admin_name || "Onbekend";
        if (emailEl) emailEl.textContent = company?.admin_email || "Geen e-mail";

    } catch (err) {
        console.error("Fout bij laden company info:", err);
    }
}



// ====================================================================
// 2. DASHBOARD STATS
// ====================================================================
async function loadDashboardCounters() {
    const cid = user.company_id;

    try {
        // Users
        const usersRes = await fetch(API_BASE + "users.php?company_id=" + cid);
        const employees = await usersRes.json();
        const empEl = document.getElementById("employeeCount");
        if (empEl) empEl.textContent = employees.length;

        // Shifts
        const shiftRes = await fetch(API_BASE + "shifts.php?company_id=" + cid);
        const shifts = await shiftRes.json();
        const shiftEl = document.getElementById("shiftCount");
        if (shiftEl) shiftEl.textContent = shifts.length;

        // Sick Today
        const today = new Date().toISOString().split("T")[0];
        const sickRes = await fetch(API_BASE + "sick_reports.php?company_id=" + cid + "&status=sick");
        const sick = await sickRes.json();
        const sickToday = sick.filter(s => s.start_date === today);
        const sickEl = document.getElementById("sickToday");
        if (sickEl) sickEl.textContent = sickToday.length;

    } catch (err) {
        console.error("Fout bij counters:", err);
    }
}



// ====================================================================
// 3. UPCOMING SHIFTS (dashboard)
// ====================================================================
async function loadUpcomingShifts() {
    const cid = user.company_id;

    try {
        const res = await fetch(API_BASE + "shifts.php?company_id=" + cid);
        const shifts = await res.json();

        const tbody = document.getElementById("upcomingShiftsBody");
        if (!tbody) return;
        tbody.innerHTML = "";

        const upcoming = shifts
            .filter(s => new Date(s.shift_date) >= new Date())
            .slice(0, 5);

        if (!upcoming.length) {
            tbody.innerHTML = `<tr><td colspan="3">Geen aankomende diensten</td></tr>`;
            return;
        }

        upcoming.forEach(s => {
            const tr = document.createElement("tr");
            const empName = s.employee_name || s.user_name || "Onbekend";
            tr.innerHTML = `
                <td>${empName}</td>
                <td>${s.role ?? "-"}</td>
                <td>${formatDate(s.shift_date)} • ${s.start_time?.slice(0,5) ?? ""} - ${s.end_time?.slice(0,5) ?? ""}</td>
            `;
            tbody.appendChild(tr);
        });
    } catch (err) {
        console.error("Fout bij upcoming shifts:", err);
    }
}



// ====================================================================
// 4. RECENT ACTIVITY (dashboard)
// ====================================================================
async function loadRecentActivity() {
    const cid = user.company_id;

    try {
        const sickRes = await fetch(API_BASE + "sick_reports.php?company_id=" + cid);
        const sick = await sickRes.json();

        const list = document.getElementById("recentActivityBody");
        if (!list) return;
        list.innerHTML = "";

        sick.slice(0, 6).forEach(s => {
            const li = document.createElement("li");
            const empName = s.employee_name || "Onbekende werknemer";
            li.innerHTML = `
                <strong>${empName}</strong> 
                <span>${s.status === "sick" ? "Ziek gemeld" : "Hersteld"}</span>
                <small>${formatDate(s.start_date)}</small>
            `;
            list.appendChild(li);
        });
    } catch (err) {
        console.error("Fout bij recente activiteit:", err);
    }
}



// ====================================================================
// 5. EMPLOYEE TABLE
// ====================================================================
async function loadEmployeesTable() {
    const cid = user.company_id;

    try {
        const res = await fetch(API_BASE + "users.php?company_id=" + cid);
        const employees = await res.json();

        const tbody = document.getElementById("employeesBody");
        if (!tbody) return;
        tbody.innerHTML = "";

        if (!employees.length) {
            tbody.innerHTML = `<tr><td colspan="5">Geen werknemers gevonden</td></tr>`;
            return;
        }

        employees.forEach(emp => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${emp.name}</td>
                <td>${emp.email}</td>
                <td>${emp.role}</td>
                <td>${emp.status}</td>
                <td>
                    <button class="btn-secondary btn-sm" onclick="removeEmployee(${emp.id})">
                        Verwijderen
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (err) {
        console.error("Fout bij laden werknemers:", err);
    }
}

async function removeEmployee(id) {
    if (!confirm("Weet je zeker dat je deze werknemer wilt verwijderen?")) return;

    try {
        await fetch(API_BASE + "users.php?id=" + id, { method: "DELETE" });
        loadEmployeesTable();
    } catch (err) {
        console.error("Fout bij verwijderen werknemer:", err);
        alert("Verwijderen mislukt.");
    }
}



// ====================================================================
// 5b. DIRECT TOEVOEGEN – addEmployee()
// ====================================================================
async function addEmployee() {
    const name = prompt("Naam werknemer:");
    const email = prompt("E-mail werknemer:");

    if (!email) {
        alert("Email is verplicht.");
        return;
    }

    try {
        const res = await fetch(API_BASE + "users.php", {
            method: "POST",
            body: JSON.stringify({
                company_id: user.company_id,
                name: name || email,
                email: email,
                role: "employee"
            })
        });

        const json = await res.json();

        if (!json.success) {
            alert(json.error || "Kon medewerker niet toevoegen.");
            return;
        }

        alert("Medewerker toegevoegd!");
        loadEmployeesTable();

    } catch (err) {
        console.error("Serverfout bij toevoegen medewerker:", err);
        alert("Serverfout bij toevoegen medewerker.");
    }
}
window.addEmployee = addEmployee;   // zodat onclick in HTML werkt



// ====================================================================
// 6. WEEK PLANNING (schedule)
// ====================================================================
async function loadWeeklySchedule() {
    const cid = user.company_id;

    try {
        const res = await fetch(API_BASE + "shifts.php?company_id=" + cid);
        const shifts = await res.json();

        const tbody = document.getElementById("scheduleTableBody");
        if (!tbody) return;
        tbody.innerHTML = "";

        // Filter op huidige week
        const weekShifts = shifts.filter(s => getISOWeek(new Date(s.shift_date)) === currentWeek);

        const grouped = {};
        weekShifts.forEach(s => {
            const name = s.employee_name || s.user_name || "Onbekend";
            if (!grouped[name]) grouped[name] = {};
            const day = new Date(s.shift_date).getDay(); // 0=zo .. 6=za
            grouped[name][day] = s;
        });

        Object.keys(grouped).forEach(name => {
            const tr = document.createElement("tr");
            tr.innerHTML = `<td>${name}</td>`;

            for (let day = 1; day <= 7; day++) {
                const realDay = day % 7; // 1-6 blijft, 7 wordt 0 (zo)
                const shift = grouped[name][realDay];

                if (shift) {
                    tr.innerHTML += `<td>${shift.start_time?.slice(0,5) ?? ""}<br>${shift.end_time?.slice(0,5) ?? ""}</td>`;
                } else {
                    tr.innerHTML += `<td>-</td>`;
                }
            }

            tbody.appendChild(tr);
        });
    } catch (err) {
        console.error("Fout bij weekplanning:", err);
    }
}

function getISOWeek(date) {
    return getWeekNumber(date)[1];
}

function getWeekNumber(dt) {
    dt = new Date(Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate()));
    dt.setUTCDate(dt.getUTCDate() + 4 - (dt.getUTCDay() || 7));
    let yearStart = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1));
    let weekNo = Math.ceil((((dt - yearStart) / 86400000) + 1) / 7);
    return [dt.getUTCFullYear(), weekNo];
}



// ====================================================================
// 7. SICK REPORTS (sickLeave section)
// ====================================================================
async function loadSickReports() {
    const cid = user.company_id;

    try {
        const res = await fetch(API_BASE + "sick_reports.php?company_id=" + cid);
        const sick = await res.json();

        const tbody = document.getElementById("sickLeaveBody");
        if (!tbody) return;
        tbody.innerHTML = "";

        if (!sick.length) {
            tbody.innerHTML = `<tr><td colspan="5">Geen ziekmeldingen</td></tr>`;
            return;
        }

        sick.forEach(s => {
            const tr = document.createElement("tr");
            const empName = s.employee_name || "Onbekende werknemer";
            tr.innerHTML = `
                <td>${empName}</td>
                <td>-</td>
                <td>${formatDate(s.start_date)}</td>
                <td>${s.end_date ? formatDate(s.end_date) : "-"}</td>
                <td>${s.status}</td>
            `;
            tbody.appendChild(tr);
        });
    } catch (err) {
        console.error("Fout bij ziekmeldingen:", err);
    }
}



// ====================================================================
// HELPERS
// ====================================================================
function formatDate(d) {
    const date = new Date(d);
    return isNaN(date) ? d : date.toLocaleDateString("nl-NL");
}

// ==============================================
// MODAL OPENEN
// ==============================================
async function openAddShiftModal() {

    // modal tonen
    document.getElementById("shiftModal").classList.remove("hidden");
   

    // werknemers ophalen (alleen binnen eigen bedrijf)
    const res = await fetch(API_BASE + "users.php?company_id=" + user.company_id);
    const employees = await res.json();

    const select = document.getElementById("shiftEmployee");
    select.innerHTML = "";

    employees.forEach(e => {
        if (e.role === "employee") {
            select.innerHTML += `<option value="${e.id}">${e.name}</option>`;
        }
    });

    // standaard datum = vandaag
    document.getElementById("shiftDate").value = new Date().toISOString().split("T")[0];
}

function closeShiftModal() {
    document.getElementById("shiftModal").classList.add("hidden");
}
// ==============================================
// DIENST OPSLAAN
// ==============================================
async function saveShift() {

    const employee_id = document.getElementById("shiftEmployee").value;
    const shift_date  = document.getElementById("shiftDate").value;
    const start_time  = document.getElementById("shiftStart").value;
    const end_time    = document.getElementById("shiftEnd").value;
    const role        = document.getElementById("shiftRole").value;

    if (!employee_id || !shift_date || !start_time || !end_time) {
        alert("Vul alle verplichte velden in.");
        return;
    }

    // Debug: laat zien wat we versturen
    console.log("SHIFT PAYLOAD:", {
        company_id: user.company_id,
        employee_id,
        user_id: employee_id,       // <- extra voor oude PHP
        shift_date,
        start_time,
        end_time,
        role
    });

    try {
        const res = await fetch(API_BASE + "shifts.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                company_id: user.company_id,
                employee_id: employee_id, // voor nieuwe shifts.php
                user_id: employee_id,     // voor oude shifts.php (fallback)
                shift_date: shift_date,
                start_time: start_time,
                end_time: end_time,
                role: role
            })
        });

        const json = await res.json();

        if (!json.success) {
            alert(json.error || "Fout bij opslaan dienst.");
            return;
        }

        alert("Dienst succesvol ingepland!");
        closeShiftModal();
        loadWeeklySchedule(); // rooster refreshen

    } catch (err) {
        console.error("Fout bij saveShift:", err);
        alert("Serverfout bij opslaan dienst.");
    }
}

window.saveShift = saveShift;
