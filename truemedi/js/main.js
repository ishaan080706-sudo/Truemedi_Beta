// ============================================================
// TRUEMEDI — SHARED UTILITIES
// ============================================================

// ---------- Animated Counter ----------
function animateCounter(element, target, duration = 2000, suffix = '') {
    const start = 0;
    const startTime = performance.now();
    const isFloat = String(target).includes('.');

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        const current = start + (target - start) * eased;

        if (isFloat) {
            element.textContent = current.toFixed(1) + suffix;
        } else {
            element.textContent = Math.floor(current).toLocaleString() + suffix;
        }

        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }

    requestAnimationFrame(update);
}

// ---------- Intersection Observer for Scroll Animations ----------
function initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');

                // Trigger counter animation
                if (entry.target.dataset.countTo) {
                    const target = parseFloat(entry.target.dataset.countTo);
                    const suffix = entry.target.dataset.countSuffix || '';
                    animateCounter(entry.target, target, 2000, suffix);
                }

                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });

    document.querySelectorAll('.scroll-animate').forEach(el => observer.observe(el));
}

// ---------- Mobile Menu Toggle ----------
function initMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', (e) => {
            e.stopPropagation();
            hamburger.classList.toggle('active');
            navLinks.classList.toggle('active');
        });

        // Close menu when clicking a link
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navLinks.classList.remove('active');
            });
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (navLinks.classList.contains('active') &&
                !navLinks.contains(e.target) &&
                !hamburger.contains(e.target)) {
                hamburger.classList.remove('active');
                navLinks.classList.remove('active');
            }
        });
    }
}

// ---------- Create Hospital Card (Shared) ----------
function createHospitalCard(hospital) {
    // Safe access to nested properties
    const icuBeds = hospital.beds?.icu || 0;
    const ventilatorBeds = hospital.beds?.ventilator || 0;
    const generalBeds = hospital.beds?.general || 0;
    const totalBeds = icuBeds + ventilatorBeds + generalBeds;

    // Status logic
    let statusClass = 'status-available';
    let statusText = 'Available';

    if (icuBeds === 0 && ventilatorBeds === 0) {
        statusClass = 'status-critical';
        statusText = 'Critical Shortage';
    } else if (icuBeds < 3) {
        statusClass = 'status-warning';
        statusText = 'High Demand';
    }

    // Distance logic (mock or real if available)
    const distance = hospital.distance ? `${hospital.distance} km` : 'Calculated...';
    let etaHtml = '';
    if (hospital.eta) {
        const etaColor = hospital.etaVal > 20 ? 'var(--amber)' : 'var(--green)';
        etaHtml = `<span style="color: ${etaColor}; font-weight: 700;">⏱ ${hospital.eta}</span>`;
    }

    // Google Maps Directions Link
    const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(hospital.name + ' Chennai')}`;

    return `
    <div class="hospital-card ${statusClass === 'status-critical' ? 'critical-border' : ''}">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: var(--space-md);">
        <div>
          <h3 class="hospital-name">${hospital.name}</h3>
          <p class="hospital-address text-secondary">${hospital.address || 'Chennai, Tamil Nadu'}</p>
        </div>
        <div class="status-badge ${statusClass}">
          <span class="status-dot"></span>
          ${statusText}
        </div>
      </div>

      <div class="bed-grid">
        <div class="bed-stat">
          <div class="value">${icuBeds}</div>
          <div class="label">ICU Beds</div>
        </div>
        <div class="bed-stat">
          <div class="value">${ventilatorBeds}</div>
          <div class="label">Ventilator</div>
        </div>
        <div class="bed-stat">
          <div class="value">${generalBeds}</div>
          <div class="label">General</div>
        </div>
      </div>

      <div class="meta-row" style="margin-top: var(--space-md); padding-top: var(--space-sm); border-top: 1px solid var(--border-subtle); display: flex; justify-content: space-between; font-size: 0.85rem;">
        <span class="text-muted">Last updated: <strong style="color: var(--text-primary);">${hospital.lastUpdated || 'Just now'}</strong></span>
        <span>${etaHtml || '📍 ' + distance}</span>
      </div>

      <div style="display: flex; justify-content: flex-end; gap: var(--space-sm); margin-top: var(--space-md);">
        <button onclick="openBookingModal('${hospital.id}', '${hospital.name.replace(/\'/g, "\\\'")}')" class="btn btn-red btn-sm" style="flex:1;">Book Admission</button>
        <a href="${directionsUrl}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="color: var(--green); border-color: var(--green);">📍 Maps</a>
        <a href="hospital-detail.html?id=${hospital.id}" class="btn btn-outline btn-sm">Details →</a>
      </div>
    </div>
  `;
}

// ---------- Auth State Manager (Global) ----------
function updateAuthNav() {
    const user = localStorage.getItem('truemedi_user');
    const navLinks = document.querySelector('.nav-links');

    if (user && navLinks) {
        const loginLink = navLinks.querySelector('a[href="login.html"]');
        if (loginLink) {
            loginLink.textContent = 'MediVault';
            loginLink.href = 'medivault.html';
            loginLink.classList.add('nav-highlight'); // Optional style
        }
    }
}


// Initialize everything
document.addEventListener('DOMContentLoaded', () => {
    initScrollAnimations();
    initMobileMenu();
    updateAuthNav();

    // Register Service Worker for PWA
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('./sw.js')
                .then(registration => {
                    console.log('ServiceWorker registration successful with scope: ', registration.scope);
                })
                .catch(err => {
                    console.log('ServiceWorker registration failed: ', err);
                });
        });
    }
});
