// Lightweight auth with real API + demo fallback
console.log('[auth.js] loading');
const form = document.querySelector('.auth-form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');

if (!form) {
    console.error('[auth.js] form .auth-form not found');
}

function doLoginRedirect(email) {
    if (email === 'developer@mail.com') return 'developer-dashboard.html';
    if (email === 'employer@mail.com') return 'employer-dashboard.html';
    if (email === 'employee@mail.com') return 'employee-dashboard.html';
    return null;
}

if (form) {
    form.addEventListener('submit', async function(e) {
        e.preventDefault();

        const email = (emailInput?.value || '').trim();
        const password = (passwordInput?.value || '').trim();

        console.log('[auth] submit', { email, passwordProvided: !!password });

        if(!email || !password) {
            alert('Vul zowel email als wachtwoord in!');
            return;
        }

        // Try real API login first
        try {
            const res = await fetch('api/login.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const json = await res.json();

            if (json.success) {
                console.log('[auth] API login success, redirecting to', json.redirect);
                window.location.href = json.redirect;
                return;
            } else {
                // API failed, try demo fallback
                console.log('[auth] API login failed, trying demo fallback');
            }
        } catch (err) {
            console.warn('[auth] API error, trying demo fallback:', err);
        }

        // Demo fallback
        const demoRedirect = doLoginRedirect(email);
        if (demoRedirect && password === 'demo123') {
            console.log('[auth] demo login success, redirecting to', demoRedirect);
            window.location.href = demoRedirect;
            return;
        }

        alert('Ongeldige inloggegevens');
        form.reset();
    });
}

// Helper to trigger a proper form submit (uses requestSubmit when available)
function triggerSubmit() {
    if (!form) return;
    if (typeof form.requestSubmit === 'function') {
        form.requestSubmit();
    } else {
        form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    }
}

// Demo buttons (guard for missing elements)
['demo-developer','demo-employer','demo-employee'].forEach(id => {
    const btn = document.getElementById(id);
    if (!btn) {
        console.warn('[auth.js] demo button not found:', id);
        return;
    }
    btn.addEventListener('click', () => {
        if (!emailInput || !passwordInput) return;
        if (id === 'demo-developer') emailInput.value = 'developer@mail.com';
        if (id === 'demo-employer') emailInput.value = 'employer@mail.com';
        if (id === 'demo-employee') emailInput.value = 'employee@mail.com';
        passwordInput.value = 'demo123';
        console.log('[auth] demo button clicked:', id, '->', emailInput.value);
        triggerSubmit();
    });
});
