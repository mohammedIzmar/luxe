// ===== AUTHENTICATION MODULE (with Supabase OTP Verification) =====

let currentUser = null;
let _pendingUser = null;
let _pendingOtp = null;
let _pendingOtpExpiry = null;

// ─────────────────────────────────────────────
// INIT
// ─────────────────────────────────────────────
function initializeAuth() {
    loadUser();
}

function loadUser() {
    const loggedIn = localStorage.getItem('luxeLoggedIn');
    const user     = JSON.parse(localStorage.getItem('luxeUser'));
    if (loggedIn && user) currentUser = user;
}

// ─────────────────────────────────────────────
// REGISTER FORM
// ─────────────────────────────────────────────
function setupRegisterForm() {
    const registerForm = document.getElementById('registerForm');
    if (!registerForm) return;

    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearErrorMessages('registerForm');

        const name     = document.getElementById('regName').value.trim();
        const phone    = document.getElementById('regPhone').value.trim();
        const email    = document.getElementById('regEmail').value.trim();
        const password = document.getElementById('regPassword').value.trim();

        let isValid = true;
        if (!name)                        { showError('regName',     'Please enter your full name');           isValid = false; }
        if (!phone || phone.length < 10)  { showError('regPhone',    'Please enter a valid phone number');     isValid = false; }
        if (!email || !isValidEmail(email)){ showError('regEmail',   'Please enter a valid email address');    isValid = false; }
        if (!password || password.length < 6){ showError('regPassword','Password must be at least 6 characters'); isValid = false; }
        if (!isValid) return;

        const submitBtn = registerForm.querySelector('.auth-btn');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending OTP…';

        // ── Register in Supabase Auth ──
        if (window.supabase) {
            const { data, error } = await window.supabase.auth.signUp({
                email,
                password,
                options: { data: { name, phone } }
            });
            if (error && !error.message.toLowerCase().includes('already registered')) {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Create Account';
                showError('regEmail', error.message);
                return;
            }
        }

        submitBtn.disabled = false;
        submitBtn.textContent = 'Create Account';

        // ── Generate & send OTP ──
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        _pendingOtp = otp;
        _pendingOtpExpiry = Date.now() + 60 * 60 * 1000;

        if (window.sendOtpEmail) {
            const result = await window.sendOtpEmail(email, otp);
            if (!result.success) {
                console.log('%c🔑 DEV MODE — Your OTP is: ' + otp, 'color:#d4a574;font-size:18px;font-weight:bold;');
            }
        } else {
            console.log('%c🔑 DEV MODE — Your OTP is: ' + otp, 'color:#d4a574;font-size:18px;font-weight:bold;');
        }

        _pendingUser = { name, phone, email, password, joinDate: new Date().toLocaleDateString() };
        showOtpStep(email);
    });
}

// ─────────────────────────────────────────────
// OTP STEP
// ─────────────────────────────────────────────
function showOtpStep(email) {
    const registerContainer = document.getElementById('registerContainer');
    if (!registerContainer) return;

    const authBox = registerContainer.querySelector('.auth-box');
    authBox.innerHTML = `
        <div class="auth-header">
            <h2>Verify Your Email</h2>
            <p>We sent a 6-digit code to <strong>${email}</strong></p>
        </div>
        <form id="otpForm">
            <div class="form-group">
                <label>Enter OTP Code</label>
                <input type="text" id="otpInput" placeholder="______" maxlength="6"
                    autocomplete="one-time-code" inputmode="numeric"
                    style="letter-spacing:8px;font-size:22px;text-align:center;">
                <div class="error-message" id="otpError"></div>
            </div>
            <button type="submit" class="auth-btn" id="otpSubmitBtn">Verify & Continue</button>
        </form>
        <div class="auth-toggle" style="margin-top:16px;">
            Didn't receive it?
            <a id="resendLink" onclick="resendOtp('${email}')" style="cursor:pointer;">Resend OTP</a>
            <span id="resendTimer" style="color:var(--text-light);font-size:13px;"></span>
        </div>
        <div class="auth-toggle" style="margin-top:8px;">
            <a onclick="cancelOtp()" style="cursor:pointer;color:var(--text-light);">← Back to Register</a>
        </div>
    `;

    document.getElementById('otpForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await verifyOtp(email);
    });

    startResendCooldown();
}

async function verifyOtp(email) {
    const token    = document.getElementById('otpInput').value.trim();
    const errorDiv = document.getElementById('otpError');

    errorDiv.textContent = '';
    errorDiv.classList.remove('show');

    if (!token || token.length !== 6) {
        errorDiv.textContent = 'Please enter the 6-digit OTP code';
        errorDiv.classList.add('show');
        return;
    }
    if (!_pendingOtp || Date.now() > _pendingOtpExpiry) {
        errorDiv.textContent = 'OTP has expired. Please go back and register again.';
        errorDiv.classList.add('show');
        return;
    }
    if (token !== _pendingOtp) {
        errorDiv.textContent = 'Invalid OTP code. Please check your email and try again.';
        errorDiv.classList.add('show');
        return;
    }

    _pendingOtp = null;
    _pendingOtpExpiry = null;
    await onVerificationSuccess();
}

async function resendOtp(email) {
    const resendLink = document.getElementById('resendLink');
    if (resendLink) resendLink.style.pointerEvents = 'none';

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    _pendingOtp = otp;
    _pendingOtpExpiry = Date.now() + 60 * 60 * 1000;

    if (window.sendOtpEmail) {
        await window.sendOtpEmail(email, otp);
    } else {
        console.log('%c🔑 DEV MODE — Resent OTP is: ' + otp, 'color:#d4a574;font-size:18px;font-weight:bold;');
    }

    startResendCooldown();
}

function startResendCooldown(seconds = 60) {
    const timerSpan  = document.getElementById('resendTimer');
    const resendLink = document.getElementById('resendLink');
    if (!timerSpan || !resendLink) return;

    resendLink.style.pointerEvents = 'none';
    resendLink.style.opacity = '0.4';
    let remaining = seconds;
    timerSpan.textContent = ` (${remaining}s)`;

    const interval = setInterval(() => {
        remaining--;
        if (remaining <= 0) {
            clearInterval(interval);
            timerSpan.textContent = '';
            resendLink.style.pointerEvents = 'auto';
            resendLink.style.opacity = '1';
        } else {
            timerSpan.textContent = ` (${remaining}s)`;
        }
    }, 1000);
}

function cancelOtp() {
    _pendingUser = null;
    location.reload();
}

// ─────────────────────────────────────────────
// POST-VERIFICATION — saves user everywhere
// ─────────────────────────────────────────────
async function onVerificationSuccess() {
    if (!_pendingUser) return;

    const user = { ..._pendingUser };

    // 1. Save to localStorage
    localStorage.setItem('luxeUser',     JSON.stringify(user));
    localStorage.setItem('luxeLoggedIn', 'true');

    // 2. Save to luxeUsers list (for same-browser admin)
    const existingUsers = JSON.parse(localStorage.getItem('luxeUsers') || '[]');
    if (!existingUsers.find(u => u.email === user.email)) {
        existingUsers.push(user);
        localStorage.setItem('luxeUsers', JSON.stringify(existingUsers));
    }

    // 3. Save to Supabase 'users' table — so admin panel sees ALL users from any device
    if (window.supabase) {
        const { error } = await window.supabase
            .from('users')
            .upsert({
                name:      user.name,
                email:     user.email,
                phone:     user.phone,
                join_date: user.joinDate
            }, { onConflict: 'email' });

        if (error) {
            console.warn('Supabase user save warning:', error.message);
        }
    }

    currentUser  = user;
    _pendingUser = null;

    showGlobalToast('✓ Email verified! Welcome to Luxe Beauty 🎉', 'success');
    setTimeout(() => showMainContent(), 1200);
}

// ─────────────────────────────────────────────
// LOGIN FORM
// ─────────────────────────────────────────────
function setupLoginForm() {
    const loginForm = document.getElementById('loginForm');
    if (!loginForm) return;

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearErrorMessages('loginForm');

        const email    = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value.trim();

        let isValid = true;
        if (!email || !isValidEmail(email)) { showError('loginEmail',    'Please enter a valid email'); isValid = false; }
        if (!password)                       { showError('loginPassword', 'Please enter your password'); isValid = false; }
        if (!isValid) return;

        if (window.supabase) {
            const { data, error } = await window.supabase.auth.signInWithPassword({ email, password });
            if (error && error.message.toLowerCase().includes('email not confirmed')) {
                showError('loginEmail', 'Please verify your email before logging in.');
                return;
            }
        }

        const user = JSON.parse(localStorage.getItem('luxeUser'));
        if (!user)                      { showError('loginEmail',    'No account found with this email'); return; }
        if (user.email !== email)       { showError('loginEmail',    'Email not found');                  return; }
        if (user.password !== password) { showError('loginPassword', 'Incorrect password');               return; }

        localStorage.setItem('luxeLoggedIn', 'true');
        currentUser = user;
        loginForm.reset();
        setTimeout(() => showMainContent(), 500);
    });
}

// ─────────────────────────────────────────────
// AUTH UI HELPERS
// ─────────────────────────────────────────────
function toggleAuth() {
    const registerContainer = document.getElementById('registerContainer');
    const loginContainer    = document.getElementById('loginContainer');
    if (!registerContainer || !loginContainer) return;

    registerContainer.classList.toggle('active');
    loginContainer.classList.toggle('active');

    const regForm = registerContainer.querySelector('form');
    if (regForm) { regForm.reset(); clearErrorMessages('registerForm'); }
    const logForm = loginContainer.querySelector('form');
    if (logForm) { logForm.reset(); clearErrorMessages('loginForm'); }
}

function showMainContent() {
    const registerContainer = document.getElementById('registerContainer');
    const loginContainer    = document.getElementById('loginContainer');
    if (registerContainer) registerContainer.style.display = 'none';
    if (loginContainer)    loginContainer.style.display    = 'none';
    renderMainPage();
}

function logout() {
    if (window.supabase) window.supabase.auth.signOut();
    localStorage.removeItem('luxeLoggedIn');
    localStorage.removeItem('luxeUser');
    currentUser = null;
    cart = [];
    location.reload();
}

// ─────────────────────────────────────────────
// GLOBAL TOAST
// ─────────────────────────────────────────────
function showGlobalToast(message, type = 'success') {
    const bg = type === 'success'
        ? 'linear-gradient(135deg, #d4a574, #c89564)'
        : 'linear-gradient(135deg, #e57373, #c62828)';

    const toast = document.createElement('div');
    toast.style.cssText = `
        position:fixed; top:80px; right:20px;
        background:${bg}; color:#fff;
        padding:14px 24px; border-radius:6px;
        box-shadow:0 5px 20px rgba(0,0,0,0.25);
        z-index:9999; font-weight:600; font-size:14px;
        animation:slideInDown 0.3s ease;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.style.animation = 'slideOutUp 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ─────────────────────────────────────────────
// SHARED UTILITIES
// ─────────────────────────────────────────────
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showError(elementId, message) {
    const input = document.getElementById(elementId);
    if (!input) return;
    const errorDiv = input.parentElement.querySelector('.error-message');
    if (errorDiv) { errorDiv.textContent = message; errorDiv.classList.add('show'); }
}

function showSuccessMessage(elementId, message) {
    const input = document.getElementById(elementId);
    if (!input) return;
    const successDiv = input.parentElement.querySelector('.success-message');
    if (successDiv) { successDiv.textContent = message; successDiv.classList.add('show'); }
}

function clearErrorMessages(formId) {
    const form = document.getElementById(formId);
    if (!form) return;
    form.querySelectorAll('.error-message').forEach(d => { d.classList.remove('show'); d.textContent = ''; });
    form.querySelectorAll('.success-message').forEach(d => { d.classList.remove('show'); d.textContent = ''; });
}