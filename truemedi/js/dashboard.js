// ============================================================
// TRUEMEDI — DASHBOARD LOGIC
// ============================================================

let bedCounts = {
    icu: 12,
    general: 80,
    vent: 8,
};

function adjustBed(type, delta) {
    bedCounts[type] = Math.max(0, bedCounts[type] + delta);
    document.getElementById(type + 'Value').textContent = bedCounts[type];

    // Visual feedback on the spinner card
    const card = document.getElementById(type + (type === 'vent' ? 'Spinner' : 'Spinner'));
    card.style.borderColor = 'var(--cyan)';
    setTimeout(() => { card.style.borderColor = ''; }, 300);
}

function submitUpdate() {
    const btn = document.getElementById('updateBtn');
    const success = document.getElementById('updateSuccess');
    const log = document.getElementById('updateLog');

    // Flash the button
    btn.textContent = '⏳ Updating...';
    btn.disabled = true;

    setTimeout(() => {
        btn.textContent = '✅ Updated!';
        btn.style.background = 'var(--green)';
        btn.style.borderColor = 'var(--green)';

        // Show success message
        success.style.display = 'block';

        // Add to update log
        const newEntry = document.createElement('div');
        newEntry.className = 'update-log-item';
        newEntry.innerHTML = `<span>ICU: ${bedCounts.icu}, Gen: ${bedCounts.general}, Vent: ${bedCounts.vent}</span><span class="text-muted">Just now</span>`;
        log.insertBefore(newEntry, log.firstChild);

        // Flash the spinner cards green
        document.querySelectorAll('.spinner-card').forEach(card => {
            card.classList.add('flash-success');
            setTimeout(() => card.classList.remove('flash-success'), 600);
        });

        // Reset button after delay
        setTimeout(() => {
            btn.textContent = '⬆ Update Bed Count';
            btn.style.background = '';
            btn.style.borderColor = '';
            btn.disabled = false;
            success.style.display = 'none';
        }, 3000);
    }, 800);
}

// ---------- Admission Requests Logic ----------
function loadAdmissions() {
    const list = document.getElementById('admissionsList');
    if (!list) return;

    const bookings = JSON.parse(localStorage.getItem('truemedi_bookings') || '[]');

    if (bookings.length === 0) {
        list.innerHTML = '<p class="text-muted" style="text-align: center; padding: 20px;">No new requests.</p>';
        return;
    }

    list.innerHTML = '';
    // Show latest first
    bookings.reverse().forEach(b => {
        const hasVault = b.condition && b.condition.includes('[MediVault Data]');
        let conditionText = b.condition || 'None';

        // Highlight Vault Data
        if (hasVault) {
            conditionText = conditionText.replace('[MediVault Data]', '<span class="badge badge-cyan" style="background: rgba(0, 207, 255, 0.1); color: var(--cyan); padding: 2px 6px; border-radius: 4px; font-size: 0.7rem; display: inline-block; margin-bottom: 4px; border: 1px solid rgba(0, 207, 255, 0.3);">🛡️ MediVault Verified</span><br>');
            conditionText = conditionText.replace(/\n/g, '<br>');
        }

        const item = document.createElement('div');
        item.className = 'update-log-item'; // Reuse existing style
        item.style.display = 'block';
        item.style.borderLeft = hasVault ? '3px solid var(--cyan)' : '3px solid transparent';
        item.innerHTML = `
            <div class="flex justify-between" style="margin-bottom: 4px;">
                <strong style="color: var(--text-primary);">${b.patientName}</strong>
                <span class="mono" style="font-size: 0.75rem; color: var(--cyan);">${b.id}</span>
            </div>
            <div style="font-size: 0.85rem; margin-bottom: 4px;">📞 ${b.patientPhone}</div>
            <div style="font-size: 0.85rem; color: var(--text-secondary); background: var(--bg-surface); padding: 8px; border-radius: 4px;">
                ${conditionText}
            </div>
            <div class="text-muted" style="font-size: 0.7rem; text-align: right; margin-top: 4px;">
                ${new Date(b.timestamp).toLocaleTimeString()}
            </div>
        `;
        list.appendChild(item);
    });
}

// Refresh every 5s
setInterval(loadAdmissions, 5000);
document.addEventListener('DOMContentLoaded', loadAdmissions);
