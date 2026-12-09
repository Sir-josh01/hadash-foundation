let loadedOutreaches = [];

// Fetch and Render Dynamic Outreaches from Backend API
async function loadPublicOutreaches() {
    const grid = document.getElementById('outreachGalleryGrid');
    const loader = document.getElementById('loadingOutreaches');
    if (!grid) return;

    try {
        const res = await fetch('/api/outreaches');
        loadedOutreaches = await res.json();

        if (loader) loader.style.display = 'none';

        if (!loadedOutreaches || loadedOutreaches.length === 0) {
            grid.innerHTML = '<p class="text-gray-500 col-span-full text-center py-8">No outreach reports published yet.</p>';
            return;
        }

        grid.innerHTML = loadedOutreaches.map((post, index) => {
            const formattedDate = new Date(post.eventDate).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });

            const coverImage = post.images && post.images.length > 0
                ? post.images[0]
                : 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&q=80&w=800';

            return `
                <div onclick="openOutreachModal(${index})" class="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 flex flex-col group transition hover:shadow-lg cursor-pointer">
                    <div class="relative aspect-video bg-gray-100 overflow-hidden">
                        <img src="${coverImage}" alt="${post.title}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
                        <span class="absolute top-3 left-3 bg-brand-red text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-md">${post.category || 'School Visit'}</span>
                        ${post.images && post.images.length > 1 ? `<span class="absolute bottom-3 right-3 bg-black/70 text-white text-[10px] font-semibold px-2 py-0.5 rounded-md backdrop-blur-sm"><i class="fa-solid fa-images mr-1"></i>${post.images.length} Photos</span>` : ''}
                    </div>
                    <div class="p-6 flex flex-col flex-grow">
                        <div class="flex justify-between items-center text-xs text-gray-400 mb-2 font-medium">
                            <span>📍 ${post.schoolName} (${post.location})</span>
                            <span>${formattedDate}</span>
                        </div>
                        <h4 class="font-bold text-brand-dark text-lg mb-2 group-hover:text-brand-red transition-colors">${post.title}</h4>
                        <p class="text-xs text-gray-600 mb-4 flex-grow line-clamp-3">${post.summary}</p>
                        <div class="pt-4 border-t border-gray-100 flex justify-between items-center text-xs">
                            <span class="bg-pink-50 text-brand-pink font-bold px-2.5 py-1 rounded-full">👥 ${post.studentsImpacted} Students</span>
                            <span class="text-brand-red font-semibold text-[11px]">Read Full Story <i class="fa-solid fa-arrow-right ml-1"></i></span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    } catch (err) {
        if (loader) loader.innerHTML = '<p class="text-red-500 text-sm">Failed to load outreach reports.</p>';
    }
}

// Open Lightbox Modal with Full Story and Photo Strip
function openOutreachModal(index) {
    const post = loadedOutreaches[index];
    if (!post) return;

    const modalContent = document.getElementById('outreachModalContent');
    const formattedDate = new Date(post.eventDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    const hasImages = post.images && post.images.length > 0;
    const mainImg = hasImages ? post.images[0] : 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&q=80&w=800';

    modalContent.innerHTML = `
        <div class="flex items-center gap-2 text-xs font-semibold text-brand-red uppercase tracking-wider">
            <span>${post.category || 'Outreach'}</span> • <span>${formattedDate}</span>
        </div>
        
        <h3 class="text-2xl font-extrabold text-brand-dark">${post.title}</h3>
        <p class="text-xs text-gray-500 font-medium">📍 ${post.schoolName} — ${post.location}</p>

        <div class="relative aspect-video rounded-2xl overflow-hidden bg-gray-100 border border-gray-100 mt-2">
            <img id="lightboxMainImg" src="${mainImg}" class="w-full h-full object-cover">
        </div>

        ${hasImages && post.images.length > 1 ? `
            <div class="flex gap-2 overflow-x-auto pt-2 pb-1">
                ${post.images.map(imgUrl => `
                    <button onclick="setLightboxImg('${imgUrl}')" class="w-16 h-12 rounded-lg overflow-hidden border-2 border-transparent hover:border-brand-pink focus:border-brand-pink flex-shrink-0 transition">
                        <img src="${imgUrl}" class="w-full h-full object-cover">
                    </button>
                `).join('')}
            </div>
        ` : ''}

        <div class="pt-4 border-t border-gray-100 space-y-3">
            <div class="bg-brand-pinkLight p-3.5 rounded-xl text-xs text-brand-dark font-medium leading-relaxed">
                <strong class="text-brand-red">Summary:</strong> ${post.summary}
            </div>
            
            <div class="text-xs text-gray-700 leading-relaxed space-y-2 max-h-60 overflow-y-auto pr-1">
                <p class="font-semibold text-gray-900">Full Event Story:</p>
                <p class="whitespace-pre-line text-gray-600">${post.story || 'No story details available.'}</p>
            </div>
            
            <div class="pt-2 flex justify-between items-center text-xs border-t border-gray-100">
                <span class="bg-gray-100 text-gray-700 font-bold px-3 py-1 rounded-full">👥 ${post.studentsImpacted} Students Reached</span>
                <span class="text-brand-red font-semibold"><i class="fa-solid fa-circle-check mr-1"></i> Verified Field Report</span>
            </div>
        </div>
    `;

    openModal('outreachModal');
}

function setLightboxImg(url) {
    const mainImg = document.getElementById('lightboxMainImg');
    if (mainImg) mainImg.src = url;
}

// Submit Contact Message to Backend
const contactForm = document.getElementById('contactForm');
if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const inputs = contactForm.querySelectorAll('input, textarea');
        const payload = {
            name: inputs[0].value,
            email: inputs[1].value,
            subject: inputs[2].value,
            message: inputs[3].value
        };

        try {
            const res = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (res.ok && data.success) {
                alert('Thank you! Your message has been sent to the Hadash team.');
                contactForm.reset();
            } else {
                alert(data.message || 'Failed to send message');
            }
        } catch (err) {
            alert('Server connection error');
        }
    });
}

// Submit Pledge Notice to Backend
async function handlePledgeSubmit(e) {
    e.preventDefault();

    const payload = {
        donorName: document.getElementById('pledgeDonorName').value.trim(),
        amount: document.getElementById('pledgeAmount').value.trim()
    };

    try {
        const res = await fetch('/api/pledges', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json();

        if (res.ok && data.success) {
            alert('Thank you! We have logged your donation notice.');
            closeModal('pledgeModal');
            e.target.reset();
        } else {
            alert(data.message || 'Submission failed');
        }
    } catch (err) {
        console.error('Pledge submit error:', err);
        alert('Server connection error');
    }
}

// Handle Volunteer API Form Submission
async function handleVolunteerSubmit(e) {
    e.preventDefault();
    const msg = document.getElementById('volMessage');
    if (msg) msg.classList.add('hidden');

    const payload = {
        fullName: document.getElementById('volName').value,
        phone: document.getElementById('volPhone').value,
        skillArea: document.getElementById('volSkill').value
    };

    try {
        const res = await fetch('/api/volunteers', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json();

        if (res.ok && data.success) {
            if (msg) {
                msg.textContent = 'Volunteer application submitted successfully!';
                msg.className = 'mt-3 text-center text-xs font-medium text-emerald-600';
                msg.classList.remove('hidden');
            }
            setTimeout(() => {
                closeModal('volunteerModal');
                e.target.reset();
                if (msg) msg.classList.add('hidden');
            }, 2000);
        } else {
            if (msg) {
                msg.textContent = data.message || 'Submission failed';
                msg.className = 'mt-3 text-center text-xs font-medium text-red-600';
                msg.classList.remove('hidden');
            }
        }
    } catch (err) {
        if (msg) {
            msg.textContent = 'Server connection error';
            msg.className = 'mt-3 text-center text-xs font-medium text-red-600';
            msg.classList.remove('hidden');
        }
    }
}

// UI Helpers: Navigation, Tabs, Tiers, Clipboard & Modals
const menuBtn = document.getElementById('menuBtn');
const mobileMenu = document.getElementById('mobileMenu');
if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
    });
}

function switchTab(tab) {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));
    document.querySelectorAll('.tab-btn').forEach(el => {
        el.classList.remove('text-brand-red', 'border-brand-red');
        el.classList.add('text-gray-500', 'border-transparent');
    });

    const targetContent = document.getElementById(`content-${tab}`);
    const activeBtn = document.getElementById(`tab-${tab}`);

    if (targetContent) targetContent.classList.remove('hidden');
    if (activeBtn) {
        activeBtn.classList.add('text-brand-red', 'border-brand-red');
        activeBtn.classList.remove('text-gray-500', 'border-transparent');
    }
}

function selectTier(btn, amount, impact) {
    document.querySelectorAll('.tier-btn').forEach(b => {
        b.classList.remove('border-brand-pink');
        b.classList.add('border-transparent');
    });
    btn.classList.remove('border-transparent');
    btn.classList.add('border-brand-pink');
    const impactText = document.getElementById('impactText');
    if (impactText) impactText.innerText = `Impact: ${impact}`;
}

function copyAccount() {
    const accElement = document.getElementById('accountNum');
    if (accElement) {
        navigator.clipboard.writeText(accElement.innerText);
        alert('Account number copied to clipboard!');
    }
}

function openModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.remove('hidden');
}

function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.add('hidden');
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        ['outreachModal', 'volunteerModal', 'pledgeModal'].forEach(id => closeModal(id));
    }
});

// Initialize Outreaches on Load
document.addEventListener('DOMContentLoaded', () => {
    loadPublicOutreaches();
});