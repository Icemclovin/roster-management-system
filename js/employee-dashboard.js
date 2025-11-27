// --- Mock Data ---
const shifts = [
    { date: '2024-11-24', shift: 'Ochtend', start: '08:00', end: '16:00', location: 'Kantoor A' },
    { date: '2024-11-25', shift: 'Middag', start: '12:00', end: '20:00', location: 'Kantoor B' },
    { date: '2024-11-26', shift: 'Ochtend', start: '08:00', end: '16:00', location: 'Kantoor A' },
    { date: '2024-11-28', shift: 'Avond', start: '16:00', end: '00:00', location: 'Kantoor A' },
];

const activities = [
    { text: 'Dienst afgerond: Ochtend', time: 'Gisteren 16:00' },
    { text: 'Rooster update gepubliceerd', time: '2 dagen geleden' },
    { text: 'Uren goedgekeurd', time: '3 dagen geleden' }
];

// Nieuwe data voor Planning
const colleagues = [
    { name: 'John Smith', role: 'Manager', shift: 'Ochtend', time: '08:00 - 16:00' },
    { name: 'Sarah Johnson', role: 'Staff', shift: 'Middag', time: '12:00 - 20:00' },
    { name: 'Mike Davis', role: 'Staff', shift: 'Ochtend', time: '08:00 - 16:00' },
    { name: 'Emma Wilson', role: 'Supervisor', shift: 'Avond', time: '16:00 - 00:00' },
];

// Nieuwe data voor Worked Hours
const workedHoursData = [
    { date: '2024-11-18', day: 'Maandag', time: '08:00 - 16:00', hours: 8, status: 'Goedgekeurd' },
    { date: '2024-11-17', day: 'Zondag', time: '12:00 - 20:00', hours: 8, status: 'Goedgekeurd' },
    { date: '2024-11-16', day: 'Zaterdag', time: '08:00 - 16:00', hours: 8, status: 'In behandeling' },
    { date: '2024-11-15', day: 'Vrijdag', time: '08:00 - 16:00', hours: 8, status: 'Goedgekeurd' },
];

// --- Functies ---

function showSection(sectionId) {
    // Verberg alle secties
    document.querySelectorAll('.section').forEach(el => el.classList.add('hidden'));
    
    // Toon de gekozen sectie
    const target = document.getElementById(sectionId);
    if(target) target.classList.remove('hidden');

    // Update Sidebar Active State
    document.querySelectorAll('.sidebar-nav a').forEach(link => link.classList.remove('active'));
    const activeLink = document.getElementById('nav-' + sectionId);
    if(activeLink) activeLink.classList.add('active');
}

function loadDashboardData() {
    // 1. Dashboard: Shifts
    const dashTable = document.getElementById('dashboardShifts');
    if(dashTable) {
        dashTable.innerHTML = shifts.slice(0, 3).map(shift => `
            <tr>
                <td>${new Date(shift.date).toLocaleDateString('nl-NL', {weekday: 'short', day: 'numeric'})}</td>
                <td>${shift.start} - ${shift.end}</td>
                <td>${shift.location}</td>
            </tr>
        `).join('');
    }

    // 2. Dashboard: Activiteiten
    const actList = document.getElementById('dashboardActivity');
    if(actList) {
        actList.innerHTML = activities.map(act => `
            <li class="activity-item">
                <div class="activity-dot"></div>
                <div>
                    <div class="activity-text">${act.text}</div>
                    <span class="activity-time">${act.time}</span>
                </div>
            </li>
        `).join('');
    }

    // 3. My Schedule: Volledige tabel
    const scheduleBody = document.getElementById('scheduleBody');
    if(scheduleBody) {
        scheduleBody.innerHTML = shifts.map(shift => `
            <tr>
                <td>${shift.date}</td>
                <td><span class="badge badge-info">${shift.shift}</span></td>
                <td>${shift.start}</td>
                <td>${shift.end}</td>
            </tr>
        `).join('');
    }

    // 4. Planning: Collega's
    const planningBody = document.getElementById('planningBody');
    if(planningBody) {
        planningBody.innerHTML = colleagues.map(col => `
            <tr>
                <td><strong>${col.name}</strong></td>
                <td><span class="badge badge-warning">${col.role}</span></td>
                <td>${col.shift}</td>
                <td>${col.time}</td>
            </tr>
        `).join('');
    }

    // 5. Worked Hours: Tabel
    const workedBody = document.getElementById('workedBody');
    if(workedBody) {
        workedBody.innerHTML = workedHoursData.map(work => `
            <tr>
                <td>${work.date}</td>
                <td>${work.day}</td>
                <td>${work.time}</td>
                <td><strong>${work.hours}u</strong></td>
                <td><span class="badge ${work.status === 'Goedgekeurd' ? 'badge-success' : 'badge-warning'}">${work.status}</span></td>
            </tr>
        `).join('');
    }

    // Herlaad iconen voor nieuwe content
    if (typeof feather !== 'undefined') {
        feather.replace();
    }
}

// Ziek melden formulier logic
document.getElementById('sickForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    alert("Ziekmelding succesvol verzonden!");
    // Hier zou je normaal een POST request doen naar de backend
    this.reset();
});

// Theme functie
function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
}

// Herlaad theme bij laden
document.addEventListener('DOMContentLoaded', () => {
    const savedTheme = localStorage.getItem('theme') || 'light';
    setTheme(savedTheme);
    loadDashboardData();
    
    // Standaard dashboard tonen
    if(!document.querySelector('.section:not(.hidden)')) {
        showSection('dashboard');
    }
});