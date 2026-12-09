
function isSuperAdmin() {
    return localStorage.getItem('adminRole') === 'SuperAdmin';
}

function applyRolePermissions() {
    const superAdminElements = document.querySelectorAll('.super-admin-only');
    superAdminElements.forEach(el => {
        if (isSuperAdmin()) {
            el.classList.remove('hidden');
        } else {
            el.classList.add('hidden');
        }
    });
}

let loadedVolunteers = [];

const loginSection = document.getElementById('loginSection');
const dashboardSection = document.getElementById('dashboardSection');
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');
const logoutBtn = document.getElementById('logoutBtn');
const outreachForm = document.getElementById('outreachForm');
const formMessage = document.getElementById('formMessage');

// Verify token state on load
const token = localStorage.getItem('adminToken');
if (token) {
    loginSection.classList.add('hidden');
    dashboardSection.classList.remove('hidden');
    logoutBtn.classList.remove('hidden');
}

// Toggle Admin Password Visibility
const togglePasswordBtn = document.getElementById('togglePasswordBtn');
const loginPasswordInput = document.getElementById('loginPassword');
const togglePasswordIcon = document.getElementById('togglePasswordIcon');

if (togglePasswordBtn && loginPasswordInput && togglePasswordIcon) {
    togglePasswordBtn.addEventListener('click', () => {
        const isPassword = loginPasswordInput.type === 'password';
        loginPasswordInput.type = isPassword ? 'text' : 'password';

        togglePasswordIcon.classList.toggle('fa-eye', !isPassword);
        togglePasswordIcon.classList.toggle('fa-eye-slash', isPassword);
    });
}


// Login Submission
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.classList.add('hidden');

    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    try {
        const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();

        if (res.ok && data.success) {
            localStorage.setItem('adminToken', data.token);
            if (data.role) localStorage.setItem('adminRole', data.role);
            loginSection.classList.add('hidden');
            dashboardSection.classList.remove('hidden');
            logoutBtn.classList.remove('hidden');
        } else {
            loginError.textContent = data.message || 'Invalid credentials';
            loginError.classList.remove('hidden');
        }
    } catch (err) {
        loginError.textContent = 'Server connection error';
        loginError.classList.remove('hidden');
    }
});

// Logout
logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminRole');
    location.reload();
});

// Admin Tab Switcher
function switchAdminTab(tab) {
    document.querySelectorAll('.admin-tab-content').forEach(el => el.classList.add('hidden'));
    document.querySelectorAll('.admin-tab-btn').forEach(btn => {
        btn.classList.remove('bg-white', 'text-brand-dark', 'shadow-sm', 'font-bold');
        btn.classList.add('text-gray-500', 'font-semibold');
    });

    document.getElementById(`adminContent-${tab}`).classList.remove('hidden');
    const activeBtn = document.getElementById(`adminTab-${tab}`);
    activeBtn.classList.add('bg-white', 'text-brand-dark', 'shadow-sm', 'font-bold');
    activeBtn.classList.remove('text-gray-500', 'font-semibold');

    if (tab === 'outreaches') fetchAdminOutreaches();
    if (tab === 'volunteers') fetchAdminVolunteers();
    if (tab === 'pledges') fetchAdminPledges();
    if (tab === 'audit' && typeof fetchAdminAuditLogs === 'function') fetchAdminAuditLogs();
}

// Fetch Outreaches for Admin Table
async function fetchAdminOutreaches() {
    const tableBody = document.getElementById('adminOutreachesTable');
    const emptyMsg = document.getElementById('outreachesTableMsg');

    try {
        const res = await fetch('/api/outreaches');
        const data = await res.json();

        if (!data || data.length === 0) {
            tableBody.innerHTML = '';
            emptyMsg.classList.remove('hidden');
            return;
        }

        emptyMsg.classList.add('hidden');
        tableBody.innerHTML = data.map(item => `
            <tr class="hover:bg-gray-50 transition">
                <td class="p-4">
                    <p class="font-bold text-gray-900">${item.title}</p>
                    <span class="text-[10px] bg-pink-50 text-brand-pink font-semibold px-2 py-0.5 rounded-full">${item.category || 'General'}</span>
                </td>
                <td class="p-4">
                    <p class="font-medium text-gray-800">${item.schoolName}</p>
                    <p class="text-[11px] text-gray-400">📍 ${item.location}</p>
                </td>
                <td class="p-4 font-bold text-brand-red">
                    👥 ${item.studentsImpacted} Kids
                </td>
                <td class="p-4 text-gray-500">
                    ${new Date(item.eventDate).toLocaleDateString()}
                </td>
                <td class="p-4 text-right">
                    <button onclick="deleteOutreach('${item._id}')" class="bg-red-50 hover:bg-red-600 text-red-600 hover:text-white p-2 rounded-lg transition border border-red-100">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (err) {
        tableBody.innerHTML = `<tr><td colspan="5" class="text-center py-4 text-red-500">Failed to load reports</td></tr>`;
    }
}

// Delete Outreach Post
async function deleteOutreach(id) {
    if (!confirm('Are you sure you want to delete this outreach post?')) return;

    try {
        const res = await fetch(`/api/outreaches/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
            }
        });
        const data = await res.json();

        if (res.ok && data.success) {
            fetchAdminOutreaches();
        } else {
            alert(data.message || 'Failed to delete');
        }
    } catch (err) {
        alert('Server error while deleting post');
    }
}

// Fetch Volunteers with WhatsApp/Call Links & Status Dropdown
async function fetchAdminVolunteers() {
    const tableBody = document.getElementById('adminVolunteersTable');
    const emptyMsg = document.getElementById('volunteersTableMsg');

    try {
        const res = await fetch('/api/volunteers', {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
            }
        });
        loadedVolunteers = await res.json();

        if (!loadedVolunteers || loadedVolunteers.length === 0) {
            tableBody.innerHTML = '';
            emptyMsg.classList.remove('hidden');
            return;
        }

        emptyMsg.classList.add('hidden');
        tableBody.innerHTML = loadedVolunteers.map(vol => {
            const cleanPhone = vol.phone.replace(/\D/g, '');
            const waPhone = cleanPhone.startsWith('0') ? '234' + cleanPhone.slice(1) : cleanPhone;

            return `
                <tr class="hover:bg-gray-50 transition">
                    <td class="p-4 font-bold text-gray-900">
                        ${vol.fullName}
                        <p class="text-[10px] text-gray-400 font-normal">${new Date(vol.createdAt).toLocaleDateString()}</p>
                    </td>
                    <td class="p-4 text-gray-700 font-mono text-xs">
                        ${vol.phone}
                    </td>
                    <td class="p-4">
                        <span class="bg-emerald-50 text-emerald-700 font-semibold px-2.5 py-1 rounded-full text-[11px]">${vol.skillArea}</span>
                    </td>
                    <td class="p-4">
                        <select onchange="updateVolunteerStatus('${vol._id}', this.value)" class="text-xs font-semibold px-2 py-1 rounded-lg border border-gray-200 bg-white focus:outline-none">
                            <option value="Pending" ${vol.status === 'Pending' ? 'selected' : ''}>🟡 Pending</option>
                            <option value="Contacted" ${vol.status === 'Contacted' ? 'selected' : ''}>🔵 Contacted</option>
                            <option value="Approved" ${vol.status === 'Approved' ? 'selected' : ''}>🟢 Approved</option>
                        </select>
                    </td>
                    <td class="p-4 text-right space-x-2">
                        <a href="https://wa.me/${waPhone}?text=Hello%20${encodeURIComponent(vol.fullName)},%20this%20is%20Hadash%20Empowerment%20Foundation." target="_blank" class="inline-flex items-center gap-1 bg-emerald-50 hover:bg-emerald-600 text-emerald-600 hover:text-white px-2.5 py-1 rounded-lg transition border border-emerald-100 text-[11px] font-medium">
                            <i class="fa-brands fa-whatsapp text-xs"></i> WhatsApp
                        </a>
                        <a href="tel:${vol.phone}" class="inline-flex items-center gap-1 bg-gray-100 hover:bg-gray-800 text-gray-700 hover:text-white px-2.5 py-1 rounded-lg transition text-[11px] font-medium">
                            <i class="fa-solid fa-phone text-[10px]"></i> Call
                        </a>
                    </td>
                </tr>
            `;
        }).join('');
    } catch (err) {
        tableBody.innerHTML = `<tr><td colspan="5" class="text-center py-4 text-red-500">Failed to load volunteers</td></tr>`;
    }
}

// Update Volunteer Status in Database
async function updateVolunteerStatus(id, newStatus) {
    try {
        const res = await fetch(`/api/volunteers/${id}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
            },
            body: JSON.stringify({ status: newStatus })
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
            alert('Failed to update status');
            fetchAdminVolunteers();
        }
    } catch (err) {
        alert('Server connection error while updating status for volunteer');
    }
}

// Export Volunteers to downloadable CSV file
function exportVolunteersCSV() {
    if (!loadedVolunteers || loadedVolunteers.length === 0) {
        alert('No volunteer data available to export.');
        return;
    }

    const headers = ['Full Name', 'Phone Number', 'Skill Area', 'Applied Date'];
    const rows = loadedVolunteers.map(v => [
        `"${v.fullName.replace(/"/g, '""')}"`,
        `"${v.phone}"`,
        `"${v.skillArea.replace(/"/g, '""')}"`,
        `"${new Date(v.createdAt).toLocaleDateString()}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);

    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `hadash_volunteers_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Publish Outreach
outreachForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    formMessage.classList.add('hidden');

    const formData = new FormData();
    formData.append('title', document.getElementById('title').value);
    formData.append('schoolName', document.getElementById('schoolName').value);
    formData.append('location', document.getElementById('location').value);
    formData.append('category', document.getElementById('category').value);
    formData.append('studentsImpacted', document.getElementById('studentsImpacted').value);
    formData.append('eventDate', document.getElementById('eventDate').value);
    formData.append('summary', document.getElementById('summary').value);
    formData.append('story', document.getElementById('story').value);

    const imageFiles = document.getElementById('images').files;
    for (let i = 0; i < imageFiles.length; i++) {
        formData.append('images', imageFiles[i]);
    }

    try {
        const res = await fetch('/api/outreaches', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
            },
            body: formData
        });
        const data = await res.json();

        if (res.ok && data.success) {
            formMessage.textContent = 'Outreach report published successfully!';
            formMessage.className = 'mt-4 text-center text-xs font-bold text-emerald-600 bg-emerald-50 py-3 rounded-xl border border-emerald-100';
            formMessage.classList.remove('hidden');
            outreachForm.reset();
        } else {
            formMessage.textContent = data.message || 'Failed to publish post';
            formMessage.className = 'mt-4 text-center text-xs font-bold text-red-600 bg-red-50 py-3 rounded-xl border border-red-100';
            formMessage.classList.remove('hidden');
        }
    } catch (err) {
        formMessage.textContent = 'Error connecting to server';
        formMessage.className = 'mt-4 text-center text-xs font-bold text-red-600 bg-red-50 py-3 rounded-xl border border-red-100';
        formMessage.classList.remove('hidden');
    }
});

// Fetch Pledges Table
async function fetchAdminPledges() {
    const tableBody = document.getElementById('adminPledgesTable');
    const emptyMsg = document.getElementById('pledgesTableMsg');

    try {
        const res = await fetch('/api/pledges', {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` }
        });
        const data = await res.json();

        if (!data || data.length === 0) {
            tableBody.innerHTML = '';
            emptyMsg.classList.remove('hidden');
            return;
        }

        emptyMsg.classList.add('hidden');
        tableBody.innerHTML = data.map(p => {
            const cleanAmt = p.amount ? p.amount.toString().replace(/,/g, '') : '0';
            const formattedAmount = !isNaN(Number(cleanAmt))
                ? Number(cleanAmt).toLocaleString()
                : p.amount;

            return `
                <tr class="hover:bg-gray-50 transition">
                    <td class="p-4 font-bold text-gray-900">${p.donorName}</td>
                    <td class="p-4 font-extrabold text-emerald-600 font-mono">₦${formattedAmount}</td>
                    <td class="p-4 text-gray-400">${new Date(p.createdAt).toLocaleDateString()}</td>
                    <td class="p-4">
                        <select onchange="updatePledgeStatus('${p._id}', this.value)" class="text-xs font-semibold px-2 py-1 rounded-lg border border-gray-200 bg-white focus:outline-none">
                            <option value="Pending" ${p.status === 'Pending' ? 'selected' : ''}>🟡 Pending</option>
                            <option value="Verified" ${p.status === 'Verified' ? 'selected' : ''}>🟢 Verified</option>
                        </select>
                    </td>
                </tr>
            `;
        }).join('');
    } catch (err) {
        console.error(err);
        tableBody.innerHTML = `<tr><td colspan="4" class="text-center py-4 text-red-500">Failed to load pledges</td></tr>`;
    }
}

// Update Pledge Verification Status
async function updatePledgeStatus(id, newStatus) {
    try {
        const res = await fetch(`/api/pledges/${id}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
            },
            body: JSON.stringify({ status: newStatus })
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
            alert('Failed to update status');
            fetchAdminPledges();
        }
    } catch (err) {
        alert('Server connection error');
    }
}

async function checkSystemSync() {
    const badge = document.getElementById('syncStatusBadge');
    const dot = document.getElementById('syncDot');
    const text = document.getElementById('syncText');
    if (!badge) return;

    try {
        const res = await fetch('/api/health');
        const data = await res.json();

        if (res.ok && data.success) {
            badge.className = 'inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200';
            dot.className = 'w-2 h-2 rounded-full bg-emerald-500 animate-pulse';
            text.textContent = `Synced • DB: ${data.dbName}`;
        } else {
            throw new Error(data.database);
        }
    } catch (err) {
        badge.className = 'inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200';
        dot.className = 'w-2 h-2 rounded-full bg-red-500';
        text.textContent = 'Out of Sync • DB Offline';
    }
}

checkSystemSync();
setInterval(checkSystemSync, 30000);