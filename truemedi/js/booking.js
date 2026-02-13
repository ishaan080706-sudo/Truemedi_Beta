
// =============================================================
// HOSPITAL BOOKING MODAL & LOGIC
// =============================================================

function initBookingModal() {
  // 1. Inject Modal HTML if not already present
  if (!document.getElementById('bookingModal')) {
    const modalHtml = `
      <div id="bookingModal" class="booking-modal-backdrop">
        <div class="booking-modal-container">
          <button class="booking-modal-close" onclick="closeBookingModal()">×</button>
          
          <div id="bookingStepForm">
            <h2 class="booking-title">Book Hospital Admission</h2>
            <p class="booking-subtitle">Requesting admission at <strong id="bookingHospitalName" class="text-cyan">...</strong></p>
            
            <form id="bookingForm" onsubmit="submitBooking(event)">
              <input type="hidden" id="bookingHospitalId">
              
              <div class="form-group">
                <label>Patient Name</label>
                <input type="text" id="patientName" required placeholder="Enter full name">
              </div>

              <div class="form-group">
                <label>Phone Number</label>
                <input type="tel" id="patientPhone" required placeholder="e.g., 9876543210" pattern="[0-9]{10}">
              </div>

              <div class="form-group">
                <label>Condition / Reason (Optional)</label>
                <textarea id="patientCondition" rows="3" placeholder="Briefly describe symptoms or reason for visit..."></textarea>
              </div>

              <button type="submit" class="btn btn-red btn-full" style="margin-top: var(--space-md);">
                Confirm Booking Request
              </button>
            </form>
          </div>

          <div id="bookingStepSuccess" style="display: none; text-align: center; padding: 20px 0;">
            <div style="font-size: 3rem; margin-bottom: 10px;">✅</div>
            <h3 style="color: var(--green); margin-bottom: 10px;">Booking Requested!</h3>
            <p style="color: var(--text-muted); margin-bottom: 20px;">Your request has been sent to the hospital.</p>
            
            <div style="background: var(--bg-surface); padding: 15px; border-radius: 8px; border: 1px dashed var(--border-default); margin-bottom: 20px;">
              <div style="font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px;">Reference ID</div>
              <div id="bookingRefId" style="font-size: 1.5rem; font-weight: 700; color: var(--cyan); font-family: 'JetBrains Mono', monospace;">REF-...</div>
            </div>

            <!-- Ambulance Section -->
            <div id="ambulanceSection">
              <p style="font-size: 0.9rem; color: var(--text-primary); margin-bottom: 15px;">Need emergency transport?</p>
              <button onclick="requestAmbulance()" class="btn btn-emergency btn-full" style="font-size: 1rem; padding: 12px; animation: none; box-shadow: none;">
                🚑 Request Ambulance
              </button>
            </div>

            <!-- Ambulance Dispatched State -->
            <div id="ambulanceDispatched" style="display: none; background: rgba(0, 230, 118, 0.05); border: 1px solid rgba(0, 230, 118, 0.2); border-radius: 8px; padding: 15px; margin-top: 20px; text-align: left;">
              <h4 style="color: var(--green); font-size: 1rem; margin-bottom: 10px; display: flex; align-items: center; gap: 8px;">
                <span style="font-size: 1.2rem;">🚑</span> Ambulance Dispatched
              </h4>
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 0.85rem;">
                <div>
                  <div class="text-muted">Driver</div>
                  <strong class="text-primary" id="driverName">...</strong>
                </div>
                <div>
                  <div class="text-muted">Vehicle No</div>
                  <strong class="text-primary" id="vehicleNo">TN-01-AX-9999</strong>
                </div>
                <div>
                  <div class="text-muted">ETA</div>
                  <strong class="text-cyan" id="ambulanceEta">...</strong>
                </div>
                <div>
                  <div class="text-muted">Contact</div>
                  <a href="#" class="text-cyan" id="driverPhone">...</a>
                </div>
              </div>
            </div>

            <button onclick="closeBookingModal()" class="btn btn-outline btn-full" style="margin-top: 20px;">Close</button>
          </div>

        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
  }
}

function openBookingModal(hospitalId, hospitalName) {
  const modal = document.getElementById('bookingModal');
  if (!modal) return;

  // Reset state
  document.getElementById('bookingStepForm').style.display = 'block';
  document.getElementById('bookingStepSuccess').style.display = 'none';
  document.getElementById('ambulanceSection').style.display = 'block';
  document.getElementById('ambulanceDispatched').style.display = 'none';
  document.getElementById('bookingForm').reset();

  // Set details
  document.getElementById('bookingHospitalId').value = hospitalId;
  document.getElementById('bookingHospitalName').textContent = hospitalName;

  // Show
  modal.classList.add('visible');

  // MediVault Integration
  const vaultData = JSON.parse(localStorage.getItem('truemedi_medivault_data') || 'null');
  if (vaultData) {
    if (vaultData.name) document.getElementById('patientName').value = vaultData.name;
    if (vaultData.phone) document.getElementById('patientPhone').value = vaultData.phone;

    // Add badge if not already there
    if (!document.getElementById('vaultBadge')) {
      const badge = document.createElement('div');
      badge.id = 'vaultBadge';
      badge.innerHTML = `
        <div style="background: rgba(0, 207, 255, 0.1); border: 1px solid var(--cyan); color: var(--cyan); padding: 8px; border-radius: 6px; font-size: 0.8rem; margin-bottom: 15px; display: flex; align-items: center; gap: 8px;">
          <span>🛡️</span> <strong>MediVault Linked:</strong> Profile data attached automatically.
        </div>
      `;
      const form = document.getElementById('bookingForm');
      form.insertBefore(badge, form.firstChild);

      // Append conditions
      if (vaultData.conditions && vaultData.blood) {
        const condField = document.getElementById('patientCondition');
        if (!condField.value.includes('MediVault Data')) {
          condField.value = `[MediVault Data]\nBlood Group: ${vaultData.blood}\nConditions: ${vaultData.conditions}\n\n` + condField.value;
        }
      }
    }
  }
}

// Standalone Ambulance Request
function openAmbulanceRequest() {
  const modal = document.getElementById('bookingModal');
  if (!modal) initBookingModal(); // Ensure init
  const modalEl = document.getElementById('bookingModal');

  // Reset state
  document.getElementById('bookingStepForm').style.display = 'none';
  document.getElementById('bookingStepSuccess').style.display = 'block';
  document.getElementById('bookingRefId').parentElement.style.display = 'none'; // Hide Ref ID box
  document.getElementById('bookingStepSuccess').querySelector('h3').textContent = 'Emergency Transport';
  document.getElementById('bookingStepSuccess').querySelector('p').textContent = 'Requesting nearest ambulance...';

  // Reset Ambulance Section to "Request" state
  document.getElementById('ambulanceSection').style.display = 'block';
  document.getElementById('ambulanceDispatched').style.display = 'none';

  // Update button text to be more urgent
  const ambBtn = document.querySelector('#ambulanceSection button');
  ambBtn.innerHTML = '🚨 CONFIRM IMMEDIATE DISPATCH';
  ambBtn.onclick = requestAmbulance;

  modalEl.classList.add('visible');
}

function requestAmbulance() {
  const btn = document.querySelector('#ambulanceSection button');
  const originalText = btn.innerHTML;
  btn.innerHTML = '🚨 Dispatching...';
  btn.disabled = true;

  setTimeout(() => {
    document.getElementById('ambulanceSection').style.display = 'none';
    const dispatchDiv = document.getElementById('ambulanceDispatched');
    dispatchDiv.style.display = 'block';
    dispatchDiv.style.animation = 'slide-up 0.5s ease-out';

    // Random Driver Data
    const drivers = ['Ramesh Kumar', 'Senthil Vel', 'David Raj', 'Akbar Ali'];
    const vehicles = ['TN-01-AX-4822', 'TN-07-BF-1092', 'TN-10-AZ-5531', 'TN-05-CX-9988'];
    const etas = ['8 min', '12 min', '5 min', '15 min'];

    document.getElementById('driverName').textContent = drivers[Math.floor(Math.random() * drivers.length)];
    document.getElementById('vehicleNo').textContent = vehicles[Math.floor(Math.random() * vehicles.length)];
    document.getElementById('ambulanceEta').textContent = etas[Math.floor(Math.random() * etas.length)];
    document.getElementById('driverPhone').textContent = '9' + Math.floor(Math.random() * 900000000);
    document.getElementById('driverPhone').href = 'tel:' + document.getElementById('driverPhone').textContent;

  }, 2500);
}

function closeBookingModal() {
  const modal = document.getElementById('bookingModal');
  if (modal) {
    modal.classList.remove('visible');
  }
}

function submitBooking(e) {
  e.preventDefault();

  const hospitalId = document.getElementById('bookingHospitalId').value;
  const hospitalName = document.getElementById('bookingHospitalName').textContent;
  const name = document.getElementById('patientName').value;
  const phone = document.getElementById('patientPhone').value;
  const condition = document.getElementById('patientCondition').value;

  // Simulate network delay
  const btn = e.target.querySelector('button[type="submit"]');
  const originalText = btn.textContent;
  btn.textContent = 'Processing...';
  btn.disabled = true;

  setTimeout(() => {
    // Generate Fake Ref ID
    const refId = 'REF-' + Math.floor(1000 + Math.random() * 9000);

    // Save to LocalStorage (Simulated Backend)
    const booking = {
      id: refId,
      hospitalId,
      hospitalName,
      patientName: name,
      patientPhone: phone,
      condition,
      timestamp: new Date().toISOString(),
      status: 'Pending'
    };

    const bookings = JSON.parse(localStorage.getItem('truemedi_bookings') || '[]');
    bookings.push(booking);
    localStorage.setItem('truemedi_bookings', JSON.stringify(bookings));

    // Show Success Step
    document.getElementById('bookingStepForm').style.display = 'none';
    document.getElementById('bookingStepSuccess').style.display = 'block';
    document.getElementById('bookingRefId').textContent = refId;

    // Reset button
    btn.textContent = originalText;
    btn.disabled = false;
  }, 1500);
}

// Close on backdrop click
document.addEventListener('click', (e) => {
  const modal = document.getElementById('bookingModal');
  if (e.target === modal) {
    closeBookingModal();
  }
});

// Init on load
document.addEventListener('DOMContentLoaded', initBookingModal);
