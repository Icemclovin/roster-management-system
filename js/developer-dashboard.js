// --- Mock Data ---

const recentCompanies = [
    { id: 1, name: 'Tech Corp', admin: 'John Doe', employees: 45, created: '2024-11-15' },
    { id: 2, name: 'Retail Solutions', admin: 'Jane Smith', employees: 32, created: '2024-11-14' },
    { id: 3, name: 'Healthcare Plus', admin: 'Mike Johnson', employees: 67, created: '2024-11-12' },
    { id: 4, name: 'Logistics Pro', admin: 'Sarah Williams', employees: 28, created: '2024-11-10' },
];

const allCompanies = [
    ...recentCompanies, // Voeg de recente toe
    { id: 5, name: 'Green Energy BV', admin: 'Peter Groen', employees: 12, created: '2024-11-01' },
    { id: 6, name: 'Food Delivery Co', admin: 'Ali Hassan', employees: 88, created: '2024-10-28' },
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
    // 1. Recente Bedrijven (Dashboard)
    const recentBody = document.getElementById('recentCompaniesBody');
    if(recentBody) {
        recentBody.innerHTML = recentCompanies.map(comp => `
            <tr>
                <td><strong>${comp.name}</strong></td>
                <td>${comp.admin}</td>
                <td>${comp.employees}</td>
                <td>${new Date(comp.created).toLocaleDateString('nl-NL')}</td>
                <td>
                    <button class="btn-secondary btn-sm">Bekijk</button>
                </td>
            </tr>
        `).join('');
    }

    // 2. Alle Bedrijven (Companies Tab)
    const allBody = document.getElementById('allCompaniesBody');
    if(allBody) {
        allBody.innerHTML = allCompanies.map(comp => `
            <tr>
                <td><strong>${comp.name}</strong></td>
                <td>${comp.admin}</td>
                <td>admin@${comp.name.toLowerCase().replace(/\s/g, '')}.com</td>
                <td>${comp.employees}</td>
                <td><span class="badge badge-success">Actief</span></td>
                <td>
                    <div style="display: flex; gap: 0.5rem;">
                        <button class="btn-secondary btn-sm" title="Bewerken"><i data-feather="edit-2" style="width:14px;"></i></button>
                        <button class="btn-secondary btn-sm" style="color: var(--error-color);" title="Verwijderen"><i data-feather="trash-2" style="width:14px;"></i></button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    // Herlaad iconen (belangrijk voor de actie knoppen)
    if (typeof feather !== 'undefined') {
        feather.replace();
    }
}

// Init
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    showSection('dashboard');
});