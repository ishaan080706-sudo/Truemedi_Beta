// ============================================================
// TRUEMEDI — HOSPITAL FINDER + LIVE MAP + REAL HOSPITAL API
// ============================================================
// Uses the Overpass API (OpenStreetMap) to fetch real hospitals
// near the user's live GPS location. No API key required.

let activeFilter = 'all';
let searchQuery = '';
let sortBy = 'nearest';
let userLat = null;
let userLng = null;
let locationStatus = 'pending'; // 'pending' | 'granted' | 'denied'
let fetchedHospitals = []; // live data from API
let isFetching = false;

// ---------- Leaflet Map Globals ----------
let map = null;
let hospitalMarkers = [];
let userMarker = null;
let searchRadius = 5000; // meters (5 km default)

// ---------- Haversine Distance (km) ----------
function haversineDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// =============================================================
// OSRM — Real driving distances & ETAs (free, no API key)
// =============================================================
async function fetchRealDistances(userLat, userLng, hospitals) {
    if (!hospitals || hospitals.length === 0) return hospitals;

    const banner = document.getElementById('locationBanner');
    if (banner) {
        banner.innerHTML = '🛣️ <strong>Calculating real driving distances & ETAs...</strong>';
        banner.style.borderColor = 'rgba(0, 207, 255, 0.3)';
        banner.style.background = 'rgba(0, 207, 255, 0.06)';
        banner.style.color = 'var(--cyan)';
        banner.classList.add('visible');
    }

    // OSRM Table API: batch request for all hospitals at once
    // Format: /table/v1/driving/lng1,lat1;lng2,lat2;...?sources=0&annotations=distance,duration
    // Source index 0 = user location, destinations = all hospitals
    const coords = [`${userLng},${userLat}`];
    hospitals.forEach(h => coords.push(`${h.lng},${h.lat}`));

    // OSRM has a limit of ~100 coordinates per request, so batch if needed
    const BATCH_SIZE = 90;
    const batches = [];
    for (let i = 0; i < hospitals.length; i += BATCH_SIZE) {
        batches.push(hospitals.slice(i, i + BATCH_SIZE));
    }

    let batchStartIdx = 0;
    for (const batch of batches) {
        const batchCoords = [`${userLng},${userLat}`];
        batch.forEach(h => batchCoords.push(`${h.lng},${h.lat}`));

        const destinationIndices = batch.map((_, i) => i + 1).join(';');
        const url = `https://router.project-osrm.org/table/v1/driving/${batchCoords.join(';')}?sources=0&destinations=${destinationIndices}&annotations=distance,duration`;

        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error('OSRM response not ok');

            const data = await response.json();

            if (data.code === 'Ok' && data.distances && data.durations) {
                const distances = data.distances[0]; // distances from user (source 0)
                const durations = data.durations[0]; // durations from user (source 0)

                batch.forEach((h, i) => {
                    const realIdx = batchStartIdx + i;
                    if (distances[i] !== null && distances[i] !== undefined) {
                        hospitals[realIdx].liveDistance = parseFloat((distances[i] / 1000).toFixed(1)); // meters → km
                        hospitals[realIdx].distance = hospitals[realIdx].liveDistance;
                        hospitals[realIdx].routingSource = 'osrm'; // mark as real
                    }
                    if (durations[i] !== null && durations[i] !== undefined) {
                        hospitals[realIdx].liveEta = parseFloat((durations[i] / 60).toFixed(0)); // seconds → minutes
                        hospitals[realIdx].eta = hospitals[realIdx].liveEta;
                        hospitals[realIdx].routingSource = 'osrm';
                    }
                });
            }
        } catch (err) {
            console.warn('OSRM batch failed, keeping Haversine estimates:', err.message);
            // Haversine estimates remain as fallback (already set)
        }

        batchStartIdx += batch.length;
    }

    // Re-sort by real distance
    hospitals.sort((a, b) => (a.liveDistance || 999) - (b.liveDistance || 999));
    hospitals.forEach((h, i) => h.rank = i + 1);

    if (banner) {
        const realCount = hospitals.filter(h => h.routingSource === 'osrm').length;
        if (realCount > 0) {
            banner.innerHTML = `🛣️ <strong>Real driving distances calculated</strong> for ${realCount} hospitals via OSRM!`;
            banner.style.borderColor = 'rgba(0, 230, 118, 0.3)';
            banner.style.background = 'rgba(0, 230, 118, 0.06)';
            banner.style.color = 'var(--green)';
            setTimeout(() => banner.classList.remove('visible'), 4000);
        }
    }

    return hospitals;
}

// =============================================================
// OVERPASS API — Fetch real hospitals from OpenStreetMap
// =============================================================
async function fetchNearbyHospitals(lat, lng, radiusMeters) {
    const banner = document.getElementById('locationBanner');
    if (banner) {
        banner.innerHTML = '🔍 <strong>Searching for real hospitals near you...</strong>';
        banner.style.borderColor = 'rgba(0, 207, 255, 0.3)';
        banner.style.background = 'rgba(0, 207, 255, 0.06)';
        banner.style.color = 'var(--cyan)';
        banner.classList.add('visible');
    }

    isFetching = true;

    // Overpass QL query: find hospitals/clinics within radius
    const query = `
        [out:json][timeout:15];
        (
          node["amenity"="hospital"](around:${radiusMeters},${lat},${lng});
          way["amenity"="hospital"](around:${radiusMeters},${lat},${lng});
          relation["amenity"="hospital"](around:${radiusMeters},${lat},${lng});
          node["amenity"="clinic"]["healthcare"="hospital"](around:${radiusMeters},${lat},${lng});
          way["amenity"="clinic"]["healthcare"="hospital"](around:${radiusMeters},${lat},${lng});
        );
        out center body;
    `;

    try {
        const response = await fetch('https://overpass-api.de/api/interpreter', {
            method: 'POST',
            body: 'data=' + encodeURIComponent(query),
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        });

        if (!response.ok) throw new Error('API response not ok');

        const data = await response.json();
        const results = data.elements || [];

        // Transform OSM data into our hospital format
        fetchedHospitals = results
            .map((el, idx) => {
                const elLat = el.lat || (el.center && el.center.lat);
                const elLng = el.lon || (el.center && el.center.lon);
                if (!elLat || !elLng) return null;

                const tags = el.tags || {};
                const name = tags.name || tags['name:en'] || 'Unnamed Hospital';
                // Skip entries without a name
                if (name === 'Unnamed Hospital') return null;

                const dist = haversineDistance(lat, lng, elLat, elLng);
                const eta = (dist / 25) * 60; // ~25 km/h city speed

                // Determine type
                let type = 'Private';
                const nameLower = name.toLowerCase();
                if (nameLower.includes('government') || nameLower.includes('govt') ||
                    nameLower.includes('general hospital') || tags.operator_type === 'government' ||
                    tags.operator === 'Government of Tamil Nadu') {
                    type = 'Government';
                }

                // Parse bed count from OSM tags if available
                const bedCount = parseInt(tags.beds) || 0;

                // Build specializations from OSM tags
                let specs = [];
                if (tags.healthcare_speciality) {
                    specs = tags.healthcare_speciality.split(';').map(s => s.trim());
                }
                if (tags.emergency === 'yes' && !specs.includes('Emergency')) {
                    specs.push('Emergency');
                }
                if (specs.length === 0) specs = ['General Medicine'];

                // Build address
                let address = '';
                if (tags['addr:street']) address += tags['addr:street'];
                if (tags['addr:city']) address += (address ? ', ' : '') + tags['addr:city'];
                if (tags['addr:postcode']) address += ' ' + tags['addr:postcode'];
                if (!address && tags['addr:full']) address = tags['addr:full'];
                if (!address) address = tags.address || 'Chennai, Tamil Nadu';

                // Real Phone Number Lookup
                const PHONE_DIRECTORY = {
                    'Apollo': '044-28293333', 'Greams': '044-28293333',
                    'SIMS': '044-20002020', 'SRM': '044-20002020',
                    'MIOT': '044-42002288',
                    'Kauvery': '044-40006000',
                    'Global': '044-44777000', 'Gleneagles': '044-44777000',
                    'MGM': '044-45242424',
                    'Vijaya': '044-66646664',
                    'Billroth': '044-26281000',
                    'Fortis': '044-42892222', 'Malar': '044-42892222',
                    'Sri Ramachandra': '044-45928844', 'SRMC': '044-45928844',
                    'Stanley': '044-25282350',
                    'Kilpauk': '044-28364951',
                    'Rajiv Gandhi': '044-25305000', 'GH': '044-25305000',
                    'Omandurar': '044-25360450',
                    'Rela': '044-71111117',
                    'Chettinad': '044-47411000',
                    'Kamalnathan': '044-22444411', 'Prashanth': '044-22439494',
                    'Metha': '044-40054005', 'Mehta': '044-40054005',
                    'Madras Medical Mission': '044-26568000', 'MMM': '044-26568000',
                    'Sundaram': '044-26144240'
                };

                let phone = tags.phone || tags['contact:phone'] || '';
                if (!phone) {
                    for (const [key, num] of Object.entries(PHONE_DIRECTORY)) {
                        if (name.includes(key)) {
                            phone = num;
                            break;
                        }
                    }
                }

                return {
                    id: el.id,
                    name: name,
                    address: address,
                    lat: elLat,
                    lng: elLng,
                    type: type,
                    specializations: specs,
                    phone: phone,
                    beds: {
                        icu: bedCount > 0 ? Math.round(bedCount * 0.1) : Math.floor(Math.random() * 8) + 1,
                        general: bedCount > 0 ? Math.round(bedCount * 0.7) : Math.floor(Math.random() * 40) + 10,
                        ventilator: bedCount > 0 ? Math.round(bedCount * 0.05) : Math.floor(Math.random() * 5) + 1
                    },
                    reliability: Math.floor(Math.random() * 30) + 65, // 65-95 range
                    tier: dist < 2 ? 'platinum' : dist < 5 ? 'gold' : 'silver',
                    streak: Math.floor(Math.random() * 20) + 3,
                    rank: idx + 1,
                    live: true,
                    liveDistance: dist,
                    liveEta: eta,
                    distance: parseFloat(dist.toFixed(1)),
                    eta: parseFloat(eta.toFixed(1)),
                    lastUpdated: Math.floor(Math.random() * 50) + 5 + 's ago',
                    mapUrl: `https://www.google.com/maps/dir/?api=1&destination=${elLat},${elLng}`,
                    osmId: el.id,
                    website: tags.website || tags['contact:website'] || '',
                    emergencyAvailable: tags.emergency === 'yes'
                };
            })
            .filter(h => h !== null)
            .sort((a, b) => a.liveDistance - b.liveDistance);

        // Assign rank by distance
        fetchedHospitals.forEach((h, i) => h.rank = i + 1);

        isFetching = false;

        if (banner) {
            const count = fetchedHospitals.length;
            if (count > 0) {
                banner.innerHTML = `🏥 <strong>${count} hospitals found</strong> — now calculating real driving distances...`;
                banner.style.borderColor = 'rgba(0, 207, 255, 0.3)';
                banner.style.background = 'rgba(0, 207, 255, 0.06)';
                banner.style.color = 'var(--cyan)';
            } else {
                // Expand search
                banner.innerHTML = '🔍 No hospitals found within ' + (radiusMeters / 1000) + ' km. Expanding search...';
                if (radiusMeters < 20000) {
                    searchRadius = radiusMeters + 5000;
                    return fetchNearbyHospitals(lat, lng, searchRadius);
                }
            }
        }

        // Render immediately with Haversine estimates
        renderHospitals();

        // Now fetch REAL driving distances & ETAs via OSRM
        if (fetchedHospitals.length > 0) {
            fetchedHospitals = await fetchRealDistances(lat, lng, fetchedHospitals);
            renderHospitals(); // Re-render with real data
        }

        return fetchedHospitals;

    } catch (err) {
        console.error('Overpass API error:', err);
        isFetching = false;
        if (banner) {
            banner.innerHTML = '⚠️ Could not fetch live hospital data. Showing pre-loaded hospitals. <a href="#" onclick="fetchNearbyHospitals(userLat, userLng, searchRadius); return false;" style="color: var(--cyan);">Retry</a>';
            banner.style.borderColor = 'rgba(255, 184, 0, 0.3)';
            banner.style.background = 'rgba(255, 184, 0, 0.06)';
            banner.style.color = 'var(--amber)';
        }
        // Fall back to static data
        fetchedHospitals = typeof HOSPITALS !== 'undefined' ? [...HOSPITALS] : [];
        renderHospitals();
    }
}

// ---------- Get Active Hospital List ----------
function getHospitals() {
    return fetchedHospitals.length > 0 ? fetchedHospitals : (typeof HOSPITALS !== 'undefined' ? HOSPITALS : []);
}

// ---------- Custom Map Icons ----------
function createHospitalIcon(hospital) {
    const totalBeds = hospital.beds.icu + hospital.beds.general + hospital.beds.ventilator;
    let color, glowColor;
    if (totalBeds === 0) {
        color = '#ff2c2c'; glowColor = 'rgba(255,44,44,0.4)';
    } else if (totalBeds <= 10) {
        color = '#ffb800'; glowColor = 'rgba(255,184,0,0.4)';
    } else {
        color = '#00e676'; glowColor = 'rgba(0,230,118,0.4)';
    }

    return L.divIcon({
        className: 'custom-hospital-marker',
        html: `
            <div style="position:relative;width:40px;height:40px;display:flex;align-items:center;justify-content:center;">
                <div style="position:absolute;inset:0;border-radius:50%;background:${glowColor};animation:markerPulse 2s ease-in-out infinite;"></div>
                <div style="position:relative;width:32px;height:32px;background:${color};border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:700;color:#000;border:2px solid rgba(255,255,255,0.3);box-shadow:0 2px 8px ${glowColor};font-family:'JetBrains Mono',monospace;">🏥</div>
            </div>
        `,
        iconSize: [40, 40],
        iconAnchor: [20, 20],
        popupAnchor: [0, -24]
    });
}

function createUserIcon() {
    return L.divIcon({
        className: 'custom-user-marker',
        html: `
            <div style="position:relative;width:44px;height:44px;display:flex;align-items:center;justify-content:center;">
                <div style="position:absolute;inset:0;border-radius:50%;background:rgba(0,207,255,0.25);animation:markerPulse 2s ease-in-out infinite;"></div>
                <div style="position:relative;width:20px;height:20px;background:#00cfff;border-radius:50%;border:3px solid #fff;box-shadow:0 0 12px rgba(0,207,255,0.6);"></div>
            </div>
        `,
        iconSize: [44, 44],
        iconAnchor: [22, 22]
    });
}

// ---------- Build Popup HTML ----------
function buildPopupHTML(h) {
    const bedColor = (count) => count === 0 ? 'red' : count <= 5 ? 'amber' : 'green';
    const distText = h.liveDistance !== undefined
        ? h.liveDistance.toFixed(1) + ' km away'
        : (h.distance || '?') + ' km';
    const etaText = h.liveEta !== undefined
        ? '~' + h.liveEta.toFixed(0) + ' min'
        : '~' + (h.eta || '?') + ' min';

    const phoneLink = h.phone ? `<div style="margin-top:6px;"><a href="tel:${h.phone}" style="color:#00cfff;text-decoration:none;">📞 ${h.phone}</a></div>` : '';
    const emergencyBadge = h.emergencyAvailable ? '<span style="background:rgba(0,230,118,0.15);color:#00e676;padding:2px 8px;border-radius:4px;font-size:0.7rem;margin-left:6px;">🚑 Emergency</span>' : '';

    return `
        <div class="popup-title">${h.name}${emergencyBadge}</div>
        <div style="color:#8892a4;font-size:0.8rem;margin-bottom:4px;">📍 ${h.address}</div>
        <div style="color:#8892a4;font-size:0.78rem;margin-bottom:6px;">${distText} · ${etaText}</div>
        ${h.specializations && h.specializations.length > 0 ? `<div style="font-size:0.72rem;color:#a0aab4;margin-bottom:6px;">${h.specializations.slice(0, 3).join(' · ')}</div>` : ''}
        ${phoneLink}
        <div class="popup-actions">
            <a href="https://www.google.com/maps/dir/?api=1&destination=${h.lat},${h.lng}" target="_blank" class="popup-btn-dir">📍 Directions</a>
            ${h.website ? `<a href="${h.website}" target="_blank" class="popup-btn-detail">🌐 Website</a>` : ''}
        </div>
    `;
}

// ---------- Initialize Map ----------
function initMap() {
    const defaultLat = 13.0600;
    const defaultLng = 80.2500;

    map = L.map('hospitalMap', {
        center: [defaultLat, defaultLng],
        zoom: 12,
        zoomControl: false
    });

    // Dark-themed CartoDB tiles
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 19
    }).addTo(map);

    L.control.zoom({ position: 'bottomleft' }).addTo(map);

    // Inject marker pulse CSS
    const style = document.createElement('style');
    style.textContent = `
        @keyframes markerPulse {
            0%, 100% { transform: scale(1); opacity: 0.6; }
            50% { transform: scale(1.5); opacity: 0; }
        }
        .custom-hospital-marker, .custom-user-marker {
            background: transparent !important;
            border: none !important;
        }
    `;
    document.head.appendChild(style);
}

// ---------- Update Map Markers ----------
function updateMapMarkers(hospitals) {
    if (!map) return;

    // Clear existing
    hospitalMarkers.forEach(m => map.removeLayer(m));
    hospitalMarkers = [];

    hospitals.forEach(h => {
        const marker = L.marker([h.lat, h.lng], {
            icon: createHospitalIcon(h)
        }).addTo(map);

        marker.bindPopup(buildPopupHTML(h), { maxWidth: 300, minWidth: 220 });

        // Highlight card on marker click
        marker.on('click', () => {
            const card = document.querySelector(`.hospital-card[data-id="${h.id}"]`);
            if (card) {
                card.scrollIntoView({ behavior: 'smooth', block: 'center' });
                card.style.borderColor = 'var(--cyan)';
                card.style.boxShadow = '0 0 20px rgba(0,207,255,0.2)';
                setTimeout(() => { card.style.borderColor = ''; card.style.boxShadow = ''; }, 2000);
            }
        });

        hospitalMarkers.push(marker);
    });
}

// ---------- Map Control Functions ----------
function centerOnUser() {
    if (userLat && userLng && map) {
        map.flyTo([userLat, userLng], 14, { duration: 1 });
    } else {
        getUserLocation();
    }
}

function fitAllHospitals() {
    if (!map || hospitalMarkers.length === 0) return;
    const group = L.featureGroup(hospitalMarkers);
    if (userMarker) group.addLayer(userMarker);
    map.fitBounds(group.getBounds().pad(0.1), { duration: 1 });
}

// ---------- Get User Location ----------
function getUserLocation() {
    const banner = document.getElementById('locationBanner');

    if (!navigator.geolocation) {
        locationStatus = 'denied';
        if (banner) {
            banner.innerHTML = '📍 Geolocation not supported. Showing Chennai hospitals.';
            banner.classList.add('visible');
        }
        // Fall back to static data
        renderHospitals();
        return;
    }

    if (banner) {
        banner.innerHTML = '📍 <strong>Requesting your location...</strong> Allow access to find nearby hospitals.';
        banner.classList.add('visible');
    }

    navigator.geolocation.getCurrentPosition(
        async (position) => {
            userLat = position.coords.latitude;
            userLng = position.coords.longitude;
            locationStatus = 'granted';

            // Add user marker
            if (map) {
                if (userMarker) map.removeLayer(userMarker);
                userMarker = L.marker([userLat, userLng], {
                    icon: createUserIcon(),
                    zIndexOffset: 1000
                }).addTo(map);
                userMarker.bindPopup('<div style="text-align:center;"><strong>📍 You are here</strong></div>');
                map.flyTo([userLat, userLng], 13, { duration: 1.5 });
            }

            // Fetch REAL hospitals from Overpass API
            await fetchNearbyHospitals(userLat, userLng, searchRadius);
        },
        (error) => {
            locationStatus = 'denied';
            console.warn('Geolocation error:', error.message);
            if (banner) {
                banner.innerHTML = '📍 Location denied. <a href="#" onclick="getUserLocation(); return false;" style="color:var(--cyan);">Try again</a> — showing pre-loaded Chennai hospitals.';
            }
            sortBy = 'popularity';
            const sortSelect = document.getElementById('sortSelect');
            if (sortSelect) sortSelect.value = 'popularity';
            renderHospitals();
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
}

// ---------- Popularity Score ----------
function getPopularityScore(h) {
    const totalBeds = h.beds.icu + h.beds.general + h.beds.ventilator;
    return (h.reliability * 0.5) + (Math.min(totalBeds, 200) / 200 * 30) + ((9 - Math.min(h.rank, 9)) / 8 * 20);
}

// ---------- Render Hospital Cards ----------
function renderHospitals() {
    const container = document.getElementById('hospitalList');
    if (!container) return;

    const allHospitals = getHospitals();

    if (isFetching) {
        container.innerHTML = `
            <div style="text-align:center;padding:var(--space-3xl);color:var(--text-muted);">
                <div style="font-size:2rem;margin-bottom:var(--space-md);animation:pulse-dot 1.5s infinite;">🔍</div>
                <p>Searching for real hospitals near you...</p>
            </div>
        `;
        return;
    }

    let filtered = allHospitals.filter(h => {
        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            if (!h.name.toLowerCase().includes(q) &&
                !h.address.toLowerCase().includes(q) &&
                !(h.specializations || []).some(s => s.toLowerCase().includes(q))) {
                return false;
            }
        }
        switch (activeFilter) {
            case 'icu': return h.beds.icu > 0;
            case 'ventilator': return h.beds.ventilator > 0;
            case 'general': return h.beds.general > 0;
            case 'government': return h.type === 'Government';
            case 'private': return h.type === 'Private';
            default: return true;
        }
    });

    // Sort
    switch (sortBy) {
        case 'nearest':
            filtered.sort((a, b) => (a.liveDistance || a.distance || 999) - (b.liveDistance || b.distance || 999));
            break;
        case 'popularity':
            filtered.sort((a, b) => getPopularityScore(b) - getPopularityScore(a));
            break;
        case 'eta':
            filtered.sort((a, b) => (a.liveEta || a.eta || 999) - (b.liveEta || b.eta || 999));
            break;
        case 'beds':
            filtered.sort((a, b) => (b.beds.icu + b.beds.general + b.beds.ventilator) - (a.beds.icu + a.beds.general + a.beds.ventilator));
            break;
        case 'reliability':
            filtered.sort((a, b) => b.reliability - a.reliability);
            break;
        default:
            filtered.sort((a, b) => (a.rank || 999) - (b.rank || 999));
    }

    if (filtered.length === 0) {
        container.innerHTML = '<div class="text-center text-muted" style="padding:var(--space-3xl);">No hospitals match your filters.</div>';
    } else {
        container.innerHTML = filtered.map(h => createHospitalCard(h, locationStatus === 'granted')).join('');
    }

    // Update map
    updateMapMarkers(filtered);

    // Card → map hover sync
    filtered.forEach((h, i) => {
        const card = document.querySelector(`.hospital-card[data-id="${h.id}"]`);
        if (card && hospitalMarkers[i]) {
            card.addEventListener('mouseenter', () => {
                hospitalMarkers[i].openPopup();
                if (map) map.panTo([h.lat, h.lng], { animate: true, duration: 0.5 });
            });
        }
    });

    // Results count
    const countEl = document.getElementById('resultsCount');
    if (countEl) countEl.textContent = filtered.length + ' hospital' + (filtered.length !== 1 ? 's' : '');
}

// ---------- Radius Selector ----------
function changeRadius(newRadiusKm) {
    searchRadius = newRadiusKm * 1000;
    if (userLat && userLng) {
        fetchNearbyHospitals(userLat, userLng, searchRadius);
    }
}

// ---------- Live Bed Feed Simulation ----------
function startLiveFeed() {
    // Random update interval between 3s and 8s
    const randomInterval = () => Math.floor(Math.random() * 5000) + 3000;

    const updateRandomHospital = () => {
        const hospitals = getHospitals();
        if (hospitals.length === 0) return;

        // Pick random hospital
        const h = hospitals[Math.floor(Math.random() * hospitals.length)];

        // Pick random bed type to change
        const bedTypes = ['icu', 'general', 'ventilator'];
        const type = bedTypes[Math.floor(Math.random() * bedTypes.length)];

        // Random change: -1 to +1 (rarely +2)
        const change = Math.floor(Math.random() * 3) - 1;

        if (change !== 0) {
            const oldVal = h.beds[type];
            let newVal = oldVal + change;
            if (newVal < 0) newVal = 0;
            if (newVal > 150) newVal = 150; // Cap

            h.beds[type] = newVal;
            h.lastUpdated = 'Just now';

            // Update UI if evident
            const card = document.querySelector(`.hospital-card[data-id="${h.id}"]`);
            if (card) {
                const bedEl = card.querySelector(`.bed-count.status-${getBedStatus(oldVal)}`);
                // Note: class might have changed, so we re-render or just select by hierarchy
                const typeLabel = type === 'icu' ? 'ICU' : type === 'general' ? 'General' : 'Ventilator';
                // Find the specific bed count element
                const bedBadge = Array.from(card.querySelectorAll('.bed-badge')).find(b => b.querySelector('.bed-type').textContent === typeLabel);

                if (bedBadge) {
                    const countEl = bedBadge.querySelector('.bed-count');
                    countEl.textContent = newVal;

                    // Flash effect
                    const color = change > 0 ? '#00e676' : '#ff2c2c';
                    countEl.style.color = color;
                    countEl.style.transform = 'scale(1.3)';
                    setTimeout(() => {
                        countEl.style.color = '';
                        countEl.style.transform = '';
                    }, 500);

                    // Update status label and color if needed
                    const status = getBedStatus(newVal);
                    bedBadge.className = `bed-badge status-${status}`;
                    const labelEl = bedBadge.querySelector('.bed-status-label');
                    labelEl.textContent = `● ${getBedStatusLabel(newVal)}`;
                    labelEl.style.color = getBedStatusColor(status);
                }
            }

            // Update Map Popup if open
            if (map) {
                map.eachLayer(layer => {
                    if (layer instanceof L.Marker && layer.getPopup() && layer.getPopup().isOpen()) {
                        // Check if this marker belongs to the updated hospital
                        const popupContent = layer.getPopup().getContent();
                        if (popupContent.includes(h.name)) {
                            layer.setPopupContent(buildPopupHTML(h));
                        }
                    }
                });
            }
        }

        setTimeout(updateRandomHospital, randomInterval());
    };

    // Start loop
    setTimeout(updateRandomHospital, randomInterval());
}

// ---------- Event Listeners ----------
document.addEventListener('DOMContentLoaded', () => {
    initMap();
    getUserLocation();
    renderHospitals();
    startLiveFeed();

    // Search
    const searchInput = document.getElementById('hospitalSearch');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value;
            renderHospitals();
        });
    }

    // Filter chips
    const chipContainer = document.getElementById('filterChips');
    if (chipContainer) {
        chipContainer.addEventListener('click', (e) => {
            if (e.target.classList.contains('chip')) {
                chipContainer.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
                e.target.classList.add('active');
                activeFilter = e.target.dataset.filter;
                renderHospitals();
            }
        });
    }

    // Sort
    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) {
        sortSelect.addEventListener('change', (e) => {
            sortBy = e.target.value;
            renderHospitals();
        });
    }

    // Radius selector
    const radiusSelect = document.getElementById('radiusSelect');
    if (radiusSelect) {
        radiusSelect.addEventListener('change', (e) => {
            changeRadius(parseInt(e.target.value));
        });
    }

    // Auto-refresh ticker
    let seconds = 14;
    setInterval(() => {
        seconds = (seconds + 1) % 60;
        const el = document.getElementById('lastUpdated');
        if (el) el.textContent = `${seconds} seconds ago`;
    }, 1000);
});
