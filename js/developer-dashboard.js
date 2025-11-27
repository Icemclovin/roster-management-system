// --- Mock Data (fallback) ---

const mockRecent = [
    { id: 1, name: 'Tech Corp', admin: 'John Doe', employees: 45, created_at: '2024-11-15' },
    { id: 2, name: 'Retail Solutions', admin: 'Jane Smith', employees: 32, created_at: '2024-11-14' },
    { id: 3, name: 'Healthcare Plus', admin: 'Mike Johnson', employees: 67, created_at: '2024-11-12' },
    { id: 4, name: 'Logistics Pro', admin: 'Sarah Williams', employees: 28, created_at: '2024-11-10' },
];

const mockAll = [
    ...mockRecent,
    { id: 5, name: 'Green Energy BV', admin: 'Peter Groen', employees: 12, created_at: '2024-11-01' },
    { id: 6, name: 'Food Delivery Co', admin: 'Ali Hassan', employees: 88, created_at: '2024-10-28' },
];

let allCompanies = [];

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


async function fetchCompanies(action = 'list') {
    const url = `api/companies.php?action=${encodeURIComponent(action)}`;
    try {
        const res = await fetch(url, {cache: 'no-store'});
        if (!res.ok) throw new Error('Network error');
        const json = await res.json();
        return json.data || [];
    } catch (err) {
        console.warn('API error, using mock data:', err);
        // Fallback to mock data
        if (action === 'recent') return mockRecent;
        return mockAll;
    }
}

async function addCompany(data) {
    try {
        const res = await fetch('api/companies.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!res.ok) throw new Error('Network error');
        const json = await res.json();
        return json.data;
    } catch (err) {
        console.error('Error adding company:', err);
        alert('Fout bij toevoegen bedrijf: ' + err.message);
        return null;
    }
}

async function loadData() {
    // 1. Recente Bedrijven (Dashboard)
    const recentBody = document.getElementById('recentCompaniesBody');
    if (recentBody) {
        const recent = await fetchCompanies('recent');
        recentBody.innerHTML = recent.map(comp => `
            <tr>
                <td><strong>${escapeHtml(comp.name)}</strong></td>
                <td>${escapeHtml(comp.admin || '')}</td>
                <td>${comp.employees ?? 0}</td>
                <td>${formatDate(comp.created_at || comp.created)}</td>
                <td>
                    <button class="btn-secondary btn-sm" onclick="editCompany(${comp.id})">Bekijk</button>
                </td>
            </tr>
        `).join('');
    }

    // 2. Alle Bedrijven (Companies Tab)
    const allBody = document.getElementById('allCompaniesBody');
    if (allBody) {
        allCompanies = await fetchCompanies('list');
        renderAllCompanies();
    }

    // Herlaad iconen
    if (typeof feather !== 'undefined') {
        feather.replace();
    }
}

function renderAllCompanies() {
    const allBody = document.getElementById('allCompaniesBody');
    if (!allBody) return;
    
    allBody.innerHTML = allCompanies.map(comp => `
        <tr>
            <td><strong>${escapeHtml(comp.name)}</strong></td>
            <td>${escapeHtml(comp.admin || '')}</td>
            <td>${escapeHtml(comp.email || (`admin@${(comp.name||'').toLowerCase().replace(/\s/g,'')}.com`))}</td>
            <td>${comp.employees ?? 0}</td>
            <td><span class="badge badge-success">${escapeHtml(comp.status || 'Actief')}</span></td>
            <td>
                <div style="display: flex; gap: 0.5rem;">
                    <button class="btn-secondary btn-sm" title="Bewerken" onclick="editCompany(${comp.id})"><i data-feather="edit-2" style="width:14px;"></i></button>
                    <button class="btn-secondary btn-sm" style="color: var(--error-color);" title="Verwijderen" onclick="deleteCompany(${comp.id})"><i data-feather="trash-2" style="width:14px;"></i></button>
                </div>
            </td>
        </tr>
    `).join('');
    
    if (typeof feather !== 'undefined') {
        feather.replace();
    }
}

function editCompany(companyId) {
    const company = allCompanies.find(c => c.id === companyId);
    if (!company) {
        alert('Bedrijf niet gevonden');
        return;
    }
    
    const newName = prompt('Bedrijfsnaam:', company.name);
    if (newName === null) return;
    
    const newAdmin = prompt('Beheerder:', company.admin || '');
    const newEmployees = prompt('Aantal werknemers:', company.employees || 0);
    
    // Update lokaal
    company.name = newName;
    company.admin = newAdmin;
    company.employees = parseInt(newEmployees) || 0;
    
    renderAllCompanies();
    alert('Bedrijf bijgewerkt!');
}

function deleteCompany(companyId) {
    if (!confirm('Weet je zeker dat je dit bedrijf wilt verwijderen?')) return;
    
    allCompanies = allCompanies.filter(c => c.id !== companyId);
    renderAllCompanies();
    alert('Bedrijf verwijderd!');
}

function openAddCompanyModal() {
    const modal = document.getElementById('addCompanyModal');
    if (!modal) {
        // Maak modal aan
        const html = `
            <div id="addCompanyModal" style="display: none; position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); z-index: 1000; display: flex; align-items: center; justify-content: center;">
                <div style="background: var(--card-bg); padding: 2rem; border-radius: 12px; max-width: 500px; width: 90%;">
                    <h2 style="color: var(--text-primary); margin-bottom: 1rem;">Bedrijf Toevoegen</h2>
                    <form id="addCompanyForm">
                        <div class="form-group">
                            <label>Bedrijfsnaam *</label>
                            <input type="text" id="companyName" placeholder="Bedrijfsnaam" required />
                        </div>
                        <div class="form-group">
                            <label>Beheerder</label>
                            <input type="text" id="companyAdmin" placeholder="Beheerder naam" />
                        </div>
                        <div class="form-group">
                            <label>Email</label>
                            <input type="email" id="companyEmail" placeholder="Email adres" />
                        </div>
                        <div class="form-group">
                            <label>Aantal Werknemers</label>
                            <input type="number" id="companyEmployees" placeholder="0" min="0" />
                        </div>
                        <div style="display: flex; gap: 1rem; justify-content: flex-end;">
                            <button type="button" class="btn btn-secondary" onclick="closeAddCompanyModal()">Annuleren</button>
                            <button type="submit" class="btn btn-primary">Toevoegen</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', html);
        
        document.getElementById('addCompanyForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const newCompany = {
                name: document.getElementById('companyName').value,
                admin: document.getElementById('companyAdmin').value,
                email: document.getElementById('companyEmail').value,
                employees: parseInt(document.getElementById('companyEmployees').value) || 0
            };
            
            const result = await addCompany(newCompany);
            if (result) {
                allCompanies.push(result);
                renderAllCompanies();
                closeAddCompanyModal();
                alert('Bedrijf succesvol toegevoegd!');
            }
        });
    }
    
    document.getElementById('addCompanyModal').style.display = 'flex';
}

function closeAddCompanyModal() {
    const modal = document.getElementById('addCompanyModal');
    if (modal) modal.style.display = 'none';
}

function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatDate(d) {
    if (!d) return '';
    const date = new Date(d);
    if (isNaN(date)) return d;
    return date.toLocaleDateString('nl-NL');
}

// Init
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    showSection('dashboard');
});