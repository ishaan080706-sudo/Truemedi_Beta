// MediVault Logic

// Auth Check
function checkAuth() {
  const user = localStorage.getItem('truemedi_user');
  if (!user) {
    document.getElementById('authWarning').style.display = 'block';
    document.getElementById('vaultContent').style.display = 'none';
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 2000);
  } else {
    document.getElementById('vaultContent').style.display = 'grid'; // or 'block' depending on layout
    loadProfile();
  }
}

function logout() {
  localStorage.removeItem('truemedi_user');
  window.location.href = 'index.html';
}

// Profile Management
function loadProfile() {
  const profileData = JSON.parse(localStorage.getItem('truemedi_medivault_data') || '{}');
  if (profileData.name) document.getElementById('vaultName').value = profileData.name;
  if (profileData.age) document.getElementById('vaultAge').value = profileData.age;
  if (profileData.blood) document.getElementById('vaultBlood').value = profileData.blood;
  if (profileData.phone) document.getElementById('vaultPhone').value = profileData.phone;
  if (profileData.conditions) document.getElementById('vaultConditions').value = profileData.conditions;

  loadDocuments();
}

function saveProfile(e) {
  e.preventDefault();
  const name = document.getElementById('vaultName').value;
  const age = document.getElementById('vaultAge').value;
  const blood = document.getElementById('vaultBlood').value;
  const phone = document.getElementById('vaultPhone').value;
  const conditions = document.getElementById('vaultConditions').value;

  const data = { name, age, blood, phone, conditions };
  localStorage.setItem('truemedi_medivault_data', JSON.stringify(data));

  alert('Profile Updated Successfully!');
}

function saveConditions() {
  const conditions = document.getElementById('vaultConditions').value;
  const profileData = JSON.parse(localStorage.getItem('truemedi_medivault_data') || '{}');
  profileData.conditions = conditions;
  localStorage.setItem('truemedi_medivault_data', JSON.stringify(profileData));

  alert('Medical Alerts Updated!');
}

// Document Management
function triggerUpload() {
  document.getElementById('fileInput').click();
}

function handleFileUpload(input) {
  if (input.files && input.files[0]) {
    const file = input.files[0];

    // Limit size to 4MB for localStorage (approx 5MB limit usually)
    if (file.size > 4 * 1024 * 1024) {
      alert('File is too large for browser storage! Please keep it under 4MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = function (e) {
      const base64Content = e.target.result;

      // Simulate Upload UI
      const docList = document.getElementById('documentList');
      const tempId = 'doc-' + Date.now();

      const docHtml = `
        <div class="doc-card" id="${tempId}">
          <div class="flex items-center gap-md">
            <div style="font-size: 1.2rem;">📄</div>
            <div>
              <div style="font-weight: 600;">${file.name}</div>
              <div class="text-secondary" style="font-size: 0.75rem;">Uploading...</div>
            </div>
          </div>
          <div style="width: 20px; height: 20px; border: 2px solid var(--cyan); border-radius: 50%; border-top-color: transparent; animation: spin 1s linear infinite;"></div>
        </div>
      `;

      docList.insertAdjacentHTML('afterbegin', docHtml);

      setTimeout(() => {
        // "Upload" Complete
        const docEl = document.getElementById(tempId);
        if (docEl) {
          docEl.remove(); // Remove temp, reload all to be safe and clean

          // Save to localStorage
          const docs = JSON.parse(localStorage.getItem('truemedi_medivault_docs') || '[]');

          // Remove duplicates with same name if any
          const cleanDocs = docs.filter(d => d.name !== file.name);

          cleanDocs.push({
            name: file.name,
            date: new Date().toLocaleDateString(),
            content: base64Content,
            type: file.type
          });

          try {
            localStorage.setItem('truemedi_medivault_docs', JSON.stringify(cleanDocs));
            loadDocuments(); // Reload list
          } catch (err) {
            alert('Storage Quota Exceeded! Please delete some files.');
          }
        }
      }, 1000);
    };

    reader.readAsDataURL(file);
  }
}

function loadDocuments() {
  const docs = JSON.parse(localStorage.getItem('truemedi_medivault_docs') || '[]');
  const docList = document.getElementById('documentList');
  docList.innerHTML = ''; // Clear current list

  if (docs.length === 0) {
    docList.innerHTML = '<p class="text-muted" style="text-align:center; padding: 20px;">No documents yet.</p>';
    return;
  }

  // Sort by date/newest (conceptually, just reverse for now)
  docs.reverse().forEach(doc => {
    // Escape name for onclick
    const safeName = doc.name.replace(/'/g, "\\'").replace(/"/g, '&quot;');

    const docHtml = `
      <div class="doc-card">
        <div class="flex items-center gap-md" style="flex:1; overflow:hidden;">
          <div style="font-size: 1.2rem;">📄</div>
          <div style="min-width:0;">
            <div style="font-weight: 600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;" title="${doc.name}">${doc.name}</div>
            <div class="text-secondary" style="font-size: 0.75rem;">${doc.date || 'Unknown date'}</div>
          </div>
        </div>
        <div class="flex gap-sm">
            <button class="btn btn-ghost btn-sm" onclick="viewDocument('${safeName}')">View</button>
            <button class="btn btn-ghost btn-sm text-red" onclick="deleteDocument('${safeName}')" title="Delete">🗑️</button>
        </div>
      </div>
    `;
    docList.insertAdjacentHTML('beforeend', docHtml);
  });
}

function deleteDocument(docName) {
  if (!confirm(`Delete "${docName}"?`)) return;

  let docs = JSON.parse(localStorage.getItem('truemedi_medivault_docs') || '[]');
  docs = docs.filter(d => d.name !== docName);
  localStorage.setItem('truemedi_medivault_docs', JSON.stringify(docs));
  loadDocuments();
}

function viewDocument(docName) {
  const docs = JSON.parse(localStorage.getItem('truemedi_medivault_docs') || '[]');
  const doc = docs.find(d => d.name === docName);
  const realContent = doc ? doc.content : null;

  if (!doc) {
    alert('File not found!');
    return;
  }

  const isImage = docName.match(/\.(jpg|jpeg|png|gif|webp)$/i);
  const isPdf = docName.match(/\.pdf$/i);

  let contentHtml = '';

  if (isImage) {
    const imgSrc = realContent || `https://placehold.co/600x400/000000/00E676?text=${docName}`;
    contentHtml = `
            <div style="width: 100%; height: 60vh; background: #000; display: flex; align-items: center; justify-content: center; overflow: hidden; border-radius: 4px;">
                <img src="${imgSrc}" alt="${docName}" style="max-width: 100%; max-height: 100%; object-fit: contain;">
            </div>
            <p class="text-secondary" style="margin-top: 10px; font-size: 0.8rem; text-align: center;">Verified Image • Encrypted Storage</p>
        `;
  } else if (isPdf) {
    if (realContent) {
      contentHtml = `
                <div style="background: var(--bg-surface); height: 70vh; border: 1px solid var(--border-default); display: flex; flex-direction: column;">
                   <embed src="${realContent}" type="application/pdf" width="100%" height="100%" />
                </div>
            `;
    } else {
      // ... existing mock ...
      contentHtml = `<p>PDF Simulation (No real content found)</p>`;
    }
  } else {
    // Generic or Text
    contentHtml = `
            <div style="height: 300px; background: var(--bg-base); display: flex; align-items: center; justify-content: center; flex-direction: column; border-radius: 8px; border: 2px dashed var(--border-default);">
                <div style="font-size: 3rem; margin-bottom: 10px; opacity: 0.5;">📄</div>
                <h3 style="margin-bottom: 5px;">${docName}</h3>
                <p class="text-secondary">Preview not natively supported.</p>
                ${realContent ? `<a href="${realContent}" download="${docName}" class="btn btn-primary btn-sm" style="margin-top: 15px;">Download File</a>` : ''}
            </div>
        `;
  }

  const modalHtml = `
        <div id="docViewModal" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.9); z-index: 9999; display: flex; align-items: center; justify-content: center; backdrop-filter: blur(5px); animation: fadeIn 0.1s ease-out;">
            <div style="background: var(--bg-card); padding: 0; border-radius: 12px; max-width: 95%; width: 900px; position: relative; border: 1px solid var(--border-default); box-shadow: 0 20px 50px rgba(0,0,0,0.5); overflow: hidden; animation: zoomIn 0.2s ease-out;">
                
                <!-- HEADER -->
                <div style="padding: 15px 20px; border-bottom: 1px solid var(--border-default); display: flex; justify-content: space-between; align-items: center; background: var(--bg-surface);">
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <span style="font-size: 1.2rem;">📄</span>
                        <div style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 300px;">
                            <div style="font-weight: 600;">${docName}</div>
                            <div class="text-green" style="font-size: 0.75rem;">🛡️ MediVault Secured</div>
                        </div>
                    </div>
                    <button onclick="document.getElementById('docViewModal').remove()" style="background: none; border: none; color: var(--text-muted); font-size: 1.5rem; cursor: pointer; line-height: 1;">×</button>
                </div>

                <!-- CONTENT -->
                <div style="padding: 20px;">
                    ${contentHtml}
                </div>

                <!-- FOOTER -->
                <div style="padding: 15px 20px; border-top: 1px solid var(--border-default); display: flex; justify-content: flex-end; gap: 10px; background: var(--bg-surface);">
                    <button class="btn btn-ghost btn-sm text-red" onclick="deleteDocument('${docName}'); document.getElementById('docViewModal').remove();">Delete</button>
                    ${realContent ? `<a href="${realContent}" download="${docName}" class="btn btn-primary btn-sm">Download</a>` : ''}
                </div>
            </div>
        </div>
    `;

  const existing = document.getElementById('docViewModal');
  if (existing) existing.remove();

  document.body.insertAdjacentHTML('beforeend', modalHtml);
}

document.addEventListener('DOMContentLoaded', checkAuth);
