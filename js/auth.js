const form = document.querySelector('.auth-form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');

form.addEventListener('submit', function(e) {
    e.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    if(!email || !password) {
        alert('Vul zowel email als wachtwoord in!');
        return;
    }

    if(email === 'developer@mail.com' && password === 'demo123') {
        window.location.href = 'developer-dashboard.html';
    } else if(email === 'employer@mail.com' && password === 'demo123') {
        window.location.href = 'employer-dashboard.html';
    } else if(email === 'employee@mail.com' && password === 'demo123') {
        window.location.href = 'employee-dashboard.html';
    } else {
        alert('Ongeldige inloggegevens');
    }

    form.reset();
});

// Demo buttons
document.getElementById('demo-developer').addEventListener('click', () => {
    emailInput.value = 'developer@mail.com';
    passwordInput.value = 'demo123';
    form.dispatchEvent(new Event('submit'));
});

document.getElementById('demo-employer').addEventListener('click', () => {
    emailInput.value = 'employer@mail.com';
    passwordInput.value = 'demo123';
    form.dispatchEvent(new Event('submit'));
});

document.getElementById('demo-employee').addEventListener('click', () => {
    emailInput.value = 'employee@mail.com';
    passwordInput.value = 'demo123';
    form.dispatchEvent(new Event('submit'));
});
