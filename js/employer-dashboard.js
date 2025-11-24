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
                    <button class="btn-secondary btn-sm">Bewerk</button>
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
        scheduleBody.innerHTML = employees.map(emp => `
            <tr>
                <td><strong>${emp.name}</strong><br><span style="font-size:0.8em; color:#666">${emp.role}</span></td>
                <td><span class="badge badge-info">09:00 - 17:00</span></td>
                <td><span class="badge badge-info">09:00 - 17:00</span></td>
                <td>-</td>
                <td><span class="badge badge-warning">12:00 - 20:00</span></td>
                <td><span class="badge badge-info">09:00 - 17:00</span></td>
                <td>-</td>
                <td>-</td>
            </tr>
        `).join('');
    }

    // Herlaad iconen
    if (typeof feather !== 'undefined') {
        feather.replace();
    }
}

// Init
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    
    // Check of we al op een specifieke tab moeten zitten (optioneel) of toon dashboard
    showSection('dashboard');
});