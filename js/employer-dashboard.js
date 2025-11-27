// --- Mock Data ---

const upcomingShifts = [
    { employee: 'John Smith', role: 'Manager', time: '08:00 - 16:00' },
    { employee: 'Sarah Johnson', role: 'Staff', time: '12:00 - 20:00' },
    { employee: 'Mike Davis', role: 'Staff', time: '08:00 - 16:00' },
    { employee: 'Emma Wilson', role: 'Supervisor', time: '16:00 - 00:00' },
];

const recentActivity = [
    { text: 'Sarah Johnson ziek gemeld', time: '2 uur geleden' },
    { text: 'Nieuwe werknemer toegevoegd: Alex', time: '5 uur geleden' },
    { text: 'Rooster volgende week gepubliceerd', time: '1 dag geleden' },
];

const employees = [
    { name: 'John Smith', email: 'john@company.com', role: 'Manager', status: 'Actief' },
    { name: 'Sarah Johnson', email: 'sarah@company.com', role: 'Staff', status: 'Actief' },
    { name: 'Mike Davis', email: 'mike@company.com', role: 'Staff', status: 'Actief' },
    { name: 'Alex Brown', email: 'alex@company.com', role: 'Staff', status: 'Ziek' },
];

const roles = [
    { name: 'Admin', desc: 'Volledige toegang', color: '#ef4444' },
    { name: 'Manager', desc: 'Beheer roosters en personeel', color: '#f59e0b' },
    { name: 'Employee', desc: 'Basis toegang tot eigen rooster', color: '#10b981' },
];

let scheduleData = [
    { name: 'John Smith', role: 'Manager', ma: '09:00 - 17:00', di: '09:00 - 17:00', wo: '-', do: '12:00 - 20:00', vr: '09:00 - 17:00', za: '-', zo: '-' },
    { name: 'Sarah Johnson', role: 'Staff', ma: '09:00 - 17:00', di: '09:00 - 17:00', wo: '-', do: '12:00 - 20:00', vr: '09:00 - 17:00', za: '-', zo: '-' },
    { name: 'Mike Davis', role: 'Staff', ma: '09:00 - 17:00', di: '09:00 - 17:00', wo: '-', do: '12:00 - 20:00', vr: '09:00 - 17:00', za: '-', zo: '-' },
    { name: 'Emma Wilson', role: 'Supervisor', ma: '09:00 - 17:00', di: '09:00 - 17:00', wo: '-', do: '12:00 - 20:00', vr: '09:00 - 17:00', za: '-', zo: '-' },
];

// --- API Functions ---

async function fetchCompaniesData() {
    try {
        const res = await fetch('api/companies.php', { cache: 'no-store' });
        if (!res.ok) throw new Error('Network error');
        const json = await res.json();
        return json.data || [];
    } catch (err) {
        console.warn('[employer-dashboard] API error:', err);
        return [];
    }
}

// --- Functies ---

function showSection(sectionId) {
    // Verberg alle secties
    document.querySelectorAll('.section').forEach(el => el.classList.add('hidden'));
    
    // Toon doel sectie
    const target = document.getElementById(sectionId);
    if(target) target.classList.remove('hidden');

    // Update Navigatie
    document.querySelectorAll('.sidebar-nav a').forEach(link => link.classList.remove('active'));
    const activeLink = document.getElementById('nav-' + sectionId);
    if(activeLink) activeLink.classList.add('active');
}

function loadData() {
    // 1. Upcoming Shifts (Dashboard)
    const shiftsBody = document.getElementById('upcomingShiftsBody');
    if(shiftsBody) {
        shiftsBody.innerHTML = upcomingShifts.map(shift => `
            <tr>
                <td><strong>${shift.employee}</strong></td>
                <td><span class="badge badge-neutral">${shift.role}</span></td>
                <td>${shift.time}</td>
            </tr>
        `).join('');
    }

    // 2. Recent Activity (Dashboard)
    const activityList = document.getElementById('recentActivityBody');
    if(activityList) {
        activityList.innerHTML = recentActivity.map(act => `
            <li class="activity-item">
                <div class="activity-dot"></div>
                <div>
                    <div class="activity-text">${act.text}</div>
                    <span class="activity-time">${act.time}</span>
                </div>
            </li>
        `).join('');
    }

    // 3. Employees Table
    const empBody = document.getElementById('employeesBody');
    if(empBody) {
        empBody.innerHTML = employees.map(emp => `
            <tr>
                <td><strong>${emp.name}</strong></td>
                <td>${emp.email}</td>
                <td>${emp.role}</td>
                <td><span class="badge ${emp.status === 'Actief' ? 'badge-success' : 'badge-error'}">${emp.status}</span></td>
                <td>
                    <button class="btn-secondary btn-sm" onclick="editEmployee('${emp.name}')">Bewerk</button>
                    <button class="btn-secondary btn-sm" onclick="deleteEmployee('${emp.name}')" style="color: var(--error-color);">Verwijder</button>
                </td>
            </tr>
        `).join('');
    }

    // 4. Roles Grid
    const rolesGrid = document.getElementById('rolesGrid');
    if(rolesGrid) {
        rolesGrid.innerHTML = roles.map(role => `
            <div class="stat-card">
                <div class="stat-icon" style="background: ${role.color}20; color: ${role.color}">
                    <i data-feather="shield"></i>
                </div>
                <div class="stat-info">
                    <span class="stat-value" style="font-size: 1.25rem">${role.name}</span>
                    <span class="stat-label">${role.desc}</span>
                </div>
            </div>
        `).join('');
    }

    // 5. Mock Rooster (Scheduling) - Simpel voorbeeld
    const scheduleBody = document.getElementById('scheduleTableBody');
    if(scheduleBody) {
        // We gebruiken de employees array om rijen te maken
        scheduleBody.innerHTML = scheduleData.map((emp, idx) => `
            <tr>
                <td><strong>${emp.name}</strong><br><span style="font-size:0.8em; color:#666">${emp.role}</span></td>
                <td><span class="badge badge-info" onclick="editShift(${idx}, 'ma')" style="cursor: pointer;">${emp.ma}</span></td>
                <td><span class="badge badge-info" onclick="editShift(${idx}, 'di')" style="cursor: pointer;">${emp.di}</span></td>
                <td><span class="badge badge-info" onclick="editShift(${idx}, 'wo')" style="cursor: pointer;">${emp.wo}</span></td>
                <td><span class="badge badge-info" onclick="editShift(${idx}, 'do')" style="cursor: pointer;">${emp.do}</span></td>
                <td><span class="badge badge-warning" onclick="editShift(${idx}, 'vr')" style="cursor: pointer;">${emp.vr}</span></td>
                <td><span class="badge badge-info" onclick="editShift(${idx}, 'za')" style="cursor: pointer;">${emp.za}</span></td>
                <td><span class="badge badge-info" onclick="editShift(${idx}, 'zo')" style="cursor: pointer;">${emp.zo}</span></td>
            </tr>
        `).join('');
    }

    // Herlaad iconen
    if (typeof feather !== 'undefined') {
        feather.replace();
    }
}

function editShift(empIndex, day) {
    const days = { ma: 'Maandag', di: 'Dinsdag', wo: 'Woensdag', do: 'Donderdag', vr: 'Vrijdag', za: 'Zaterdag', zo: 'Zondag' };
    const emp = scheduleData[empIndex];
    const currentShift = emp[day];
    
    const newShift = prompt(`Wijzig dienst ${days[day]} voor ${emp.name}:\n(bijv: 08:00 - 16:00 of -)`, currentShift);
    
    if (newShift !== null) {
        emp[day] = newShift;
        loadData();
        alert('Dienst bijgewerkt!');
    }
}

function addEmployee() {
    const name = prompt('Werknemernaam:');
    if (!name) return;
    
    const email = prompt('Email adres:');
    if (!email) return;
    
    const role = prompt('Rol (Manager/Staff/Supervisor):', 'Staff');
    
    // Voeg lokaal toe voor demo
    const newEmployee = {
        name: name,
        email: email || name.toLowerCase().replace(/\s/g, '') + '@company.com',
        role: role || 'Staff',
        status: 'Actief'
    };
    
    employees.push(newEmployee);
    loadData();
    alert('Werknemer toegevoegd!');
}

async function inviteEmployee() {
    const name = prompt('Werknemernaam:');
    if (!name) return;
    
    const email = prompt('Email adres:');
    if (!email) return;
    
    const role = prompt('Rol (Manager/Staff/Employee):', 'Employee');
    
    try {
        const res = await fetch('api/send-invite.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: name,
                email: email,
                role: role || 'Employee',
                company_id: 1  // TODO: use actual company_id
            })
        });

        const json = await res.json();

        if (json.success) {
            alert('Uitnodiging verstuurd naar ' + email + '!\n\nDe medewerker ontvangt een email met een link om het account aan te maken.');
            // Voeg ook lokaal toe
            const newEmployee = { name, email, role: role || 'Employee', status: 'Uitgenodigd' };
            employees.push(newEmployee);
            loadData();
        } else {
            alert('Fout bij verzenden uitnodiging: ' + json.error);
        }
    } catch (err) {
        alert('Netwerkfout: ' + err.message);
    }
}

function editEmployee(name) {
    const emp = employees.find(e => e.name === name);
    if (!emp) return;
    
    const newName = prompt('Werknemernaam:', emp.name);
    if (!newName) return;
    
    emp.name = newName;
    emp.email = prompt('Email:', emp.email);
    emp.role = prompt('Rol:', emp.role);
    
    loadData();
    alert('Werknemer bijgewerkt!');
}

function deleteEmployee(name) {
    if (!confirm('Weet je zeker dat je deze werknemer wilt verwijderen?')) return;
    
    const idx = employees.findIndex(e => e.name === name);
    if (idx > -1) {
        employees.splice(idx, 1);
        loadData();
        alert('Werknemer verwijderd!');
    }
}

// Init
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    
    // Check of we al op een specifieke tab moeten zitten (optioneel) of toon dashboard
    showSection('dashboard');
});