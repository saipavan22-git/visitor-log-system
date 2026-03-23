// --- CONFIGURATION ---
const API_URL = "http://localhost:5000/api";

// --- GLOBAL STATE ---
let currentUser = JSON.parse(localStorage.getItem('user_session')) || null;
let currentConfig = [];
let allVisitors = [];
let tempFields = ['Full Name', 'Phone', 'Purpose'];

// --- INITIALIZATION ---
window.onload = () => {
    if(currentUser) {
        initApp();
    }
};

// --- AUTHENTICATION ---
function switchAuth(type) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.auth-form').forEach(f => f.classList.add('hidden'));
    
    if(type === 'login') {
        document.querySelector('.tab:first-child').classList.add('active');
        document.getElementById('login-form').classList.remove('hidden');
    } else {
        document.querySelector('.tab:last-child').classList.add('active');
        document.getElementById('signup-form').classList.remove('hidden');
    }
}

function toggleOtherPurpose(selectEl) {
    const other = document.getElementById('s-purpose-other');
    if(selectEl.value === 'Other') {
        other.classList.remove('hidden');
        other.focus();
    } else {
        other.classList.add('hidden');
    }
}

async function handleSignup() {
    const username = document.getElementById('s-user').value;
    const password = document.getElementById('s-pass').value;
    const confirmPass = document.getElementById('s-pass-confirm').value; // Get confirm pass
    const phone = document.getElementById('s-phone').value;
    const email = document.getElementById('s-email').value;
    
    let purpose = document.getElementById('s-purpose').value;
    if (purpose === 'Other') purpose = document.getElementById('s-purpose-other').value;

    if(!username || !password || !phone || !email) return alert("Please fill all fields");
    
    // NEW CHECK: CONFIRM PASSWORD
    if(password !== confirmPass) {
        return alert("Passwords do not match!");
    }

    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password, phone, email, purpose })
        });
        
        const data = await response.json();
        if(response.ok) {
            alert("Account Created! Please Login.");
            switchAuth('login');
        } else {
            alert(data.message || "Registration failed");
        }
    } catch (error) {
        console.error(error);
        alert("Server error. Is the backend running?");
    }
}

async function handleLogin() {
    const username = document.getElementById('l-user').value;
    const password = document.getElementById('l-pass').value;

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();
        
        if(response.ok) {
            currentUser = { id: data.userId, purpose: data.purpose };
            localStorage.setItem('user_session', JSON.stringify(currentUser));
            
            if(data.config && data.config.length > 0) {
                currentConfig = data.config;
                initApp();
            } else {
                showScreen('config');
                renderConfigBuilder();
            }
        } else {
            alert(data.message || "Invalid Login");
        }
    } catch (error) {
        console.error(error);
        alert("Server error. Is the backend running?");
    }
}

function logout() {
    localStorage.removeItem('user_session');
    location.reload();
}

// --- CONFIGURATION SETUP ---
function renderConfigBuilder() {
    const list = document.getElementById('field-list');
    list.innerHTML = '';
    tempFields.forEach((field, index) => {
        list.innerHTML += `
            <div class="field-row">
                <input type="text" value="${field}" onchange="tempFields[${index}]=this.value" style="margin:0; border:none; font-weight:600;">
                <button class="btn-del" onclick="removeField(${index})">X</button>
            </div>`;
    });
}

function addNewField() { tempFields.push("New Field"); renderConfigBuilder(); }
function removeField(i) { tempFields.splice(i, 1); renderConfigBuilder(); }

async function saveConfiguration() {
    currentConfig = tempFields;
    try {
        await fetch(`${API_URL}/auth/config`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: currentUser.id, config: currentConfig })
        });
        initApp();
    } catch (error) {
        console.error(error);
        alert("Failed to save config.");
    }
}

// --- APP NAVIGATION & CORE ---
function showScreen(id) {
    ['auth', 'config', 'app'].forEach(s => document.getElementById(s+'-screen').classList.add('hidden'));
    document.getElementById(id+'-screen').classList.remove('hidden');
}

async function initApp() {
    showScreen('app');
    document.getElementById('display-org-purpose').innerText = currentUser.purpose || "VMS";
    
    try {
        const res = await fetch(`${API_URL}/visitors/${currentUser.id}`);
        allVisitors = await res.json();
        renderForm();
        renderVisitors();
    } catch (error) {
        console.error("Error fetching visitors:", error);
    }
}

function navTo(page) {
    document.getElementById('view-dashboard').classList.add('hidden');
    document.getElementById('view-history').classList.add('hidden');
    document.getElementById('view-'+page).classList.remove('hidden');
    
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    if(page === 'history') renderHistory();
}

// --- VISITOR OPERATIONS ---
function renderForm() {
    const c = document.getElementById('dynamic-form-container');
    c.innerHTML = '';
    currentConfig.forEach(f => {
        c.innerHTML += `
            <div style="margin-bottom:10px;">
                <label style="font-size:0.8rem; font-weight:600;">${f}</label>
                <input type="text" data-label="${f}" placeholder="${f}">
            </div>`;
    });
}

async function checkInVisitor() {
    let data = {};
    let inputs = document.querySelectorAll('#dynamic-form-container input');
    for(let i of inputs) {
        if(!i.value) return alert("Please fill all fields");
        data[i.dataset.label] = i.value;
    }

    try {
        const res = await fetch(`${API_URL}/visitors`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                adminId: currentUser.id,
                data: data,
                entryTime: new Date().toLocaleTimeString(),
                date: new Date().toISOString().split('T')[0],
                status: 'Inside'
            })
        });
        
        const newVisitor = await res.json();
        allVisitors.unshift(newVisitor);
        inputs.forEach(i => i.value = '');
        renderVisitors();
        
    } catch (error) {
        console.error(error);
        alert("Check-in failed");
    }
}

async function checkOut(id) {
    try {
        const res = await fetch(`${API_URL}/visitors/checkout/${id}`, { method: 'PUT' });
        const data = await res.json();
        
        const v = allVisitors.find(x => x._id === id);
        if (v) {
            v.status = "Checked Out";
            v.exitTime = data.exitTime;
            renderVisitors();
        }
    } catch (error) {
        console.error(error);
        alert("Checkout failed");
    }
}

function renderVisitors() {
    const list = document.getElementById('visitor-list-container');
    list.innerHTML = '';
    const active = allVisitors.filter(v => v.status === 'Inside');
    
    if(active.length === 0) {
        list.innerHTML = `<div style="text-align:center; color:#888; padding:20px;">No visitors currently inside</div>`;
        return;
    }

    active.forEach(v => {
        let details = '';
        const keys = Object.keys(v.data);
        const titleKey = keys[0];
        keys.slice(1).forEach(k => {
            details += `<div class="v-data-row"><span class="v-label">${k}:</span><span>${v.data[k]}</span></div>`;
        });
        
        list.innerHTML += `
        <div class="visitor-card">
            <div>
                <h3 style="margin:0 0 10px 0;">${v.data[titleKey]}</h3>
                ${details}
            </div>
            <div style="text-align:right">
                <div class="time-badge">🕒 ${v.entryTime}</div>
                <button class="btn-outline" style="color:var(--danger); border-color:var(--danger);" onclick="checkOut('${v._id}')">Check Out</button>
            </div>
        </div>`;
    });
}

// --- HISTORY & EXPORT ---
function renderHistory() {
    const tbody = document.getElementById('table-body');
    const thead = document.getElementById('table-head-row');
    
    let h = '';
    currentConfig.forEach(c => h += `<th>${c}</th>`);
    thead.innerHTML = h + `<th>In</th><th>Out</th><th>Status</th>`;

    const txt = document.getElementById('filter-text').value.toLowerCase();
    const date = document.getElementById('filter-date').value;

    const filtered = allVisitors.filter(v => {
        const matchTxt = Object.values(v.data).some(d => String(d).toLowerCase().includes(txt));
        const matchDate = date ? v.date === date : true;
        return matchTxt && matchDate;
    });

    tbody.innerHTML = '';
    filtered.forEach(v => {
        let r = '<tr>';
        currentConfig.forEach(k => r += `<td>${v.data[k] || '-'}</td>`);
        r += `<td>${v.entryTime}</td><td>${v.exitTime}</td><td><span class="${v.status==='Inside'?'status-in':'status-out'}">${v.status}</span></td></tr>`;
        tbody.innerHTML += r;
    });
    
    window.currentFilteredData = filtered;
}

function applyFilter() { renderHistory(); }

function downloadCSV() {
    const dataToExport = window.currentFilteredData || allVisitors;
    if(dataToExport.length === 0) return alert("No data to export");

    const headers = [...currentConfig, "Entry Time", "Exit Time", "Date", "Status"];
    const rows = dataToExport.map(v => {
        const rowData = currentConfig.map(field => `"${v.data[field] || ''}"`); 
        rowData.push(`"${v.entryTime}"`, `"${v.exitTime || ''}"`, `"${v.date}"`, `"${v.status}"`);
        return rowData.join(",");
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "visitor_log_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}