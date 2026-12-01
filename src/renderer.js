// ==========================================
// GVAULT — Gmail & 2FA Desktop Manager
// Pure SVG UI (Zero Emojis)
// ==========================================

let accounts = [];
let settings = {
  autoClearClipboardSeconds: 30,
  maskPasswordsByDefault: true,
  chromeExecutablePath: '',
  categories: ['Personal', 'Work', 'Ads & Business', 'YouTube', 'Development', 'Client']
};

let activeFilter = 'all';
let searchQuery = '';
let selectedAccountId = null;
let checkedAccountIds = new Set();
let pendingDeleteIds = [];
let maskAllPasswords = true;
let revealedPasswordIds = new Set();
let liveTotpMap = {};
let globalTotpRemaining = 30;

// SVG Icon Snippets (Pure SVG, No Emojis)
const SVG = {
  star: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`,
  copy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`,
  eye: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`,
  eyeOff: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`,
  mail: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>`,
  phone: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>`,
  shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`,
  chrome: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="4"></circle><line x1="21.17" y1="8" x2="12" y2="8"></line><line x1="3.95" y1="6.06" x2="8.54" y2="14"></line><line x1="10.88" y1="21.94" x2="15.46" y2="14"></line></svg>`,
  edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>`,
  trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>`,
  folder: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
  globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>`
};

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatOtpCode(code) {
  if (!code || code.length !== 6) return '--- ---';
  return `${code.slice(0, 3)} ${code.slice(3)}`;
}

function generateStrongPassword(len = 16) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*_+-=';
  let out = '';
  const randomValues = new Uint32Array(len);
  window.crypto.getRandomValues(randomValues);
  for (let i = 0; i < len; i++) {
    out += chars[randomValues[i] % chars.length];
  }
  return out;
}

function showToast(message) {
  const container = document.getElementById('toastContainer');
  const item = document.createElement('div');
  item.className = 'toast-item';
  item.innerHTML = `${SVG.check}<span>${escapeHtml(message)}</span>`;
  container.appendChild(item);
  setTimeout(() => {
    item.style.opacity = '0';
    item.style.transition = 'opacity 0.2s ease';
    setTimeout(() => item.remove(), 200);
  }, 2400);
}

async function copyText(text, label = 'ទិន្នន័យ') {
  if (!text) return;
  await window.gvaultAPI.copyToClipboard(text, settings.autoClearClipboardSeconds);
  showToast(`បាន Copy ${label} រួចរាល់`);
}

// ==========================================
// Initialization & TOTP Sync Loop
// ==========================================
async function initApp() {
  settings = await window.gvaultAPI.getSettings();
  accounts = await window.gvaultAPI.getAccounts();
  maskAllPasswords = settings.maskPasswordsByDefault !== false;

  setupEventListeners();
  await initAutoUpdaterUI();
  await refreshTotpCodes();
  renderAll();

  // Refresh TOTP every second
  setInterval(async () => {
    await refreshTotpCodes();
    updateLiveTotpDOM();
  }, 1000);
}

async function refreshTotpCodes() {
  const secretsMap = {};
  for (const acc of accounts) {
    if (acc.totpSecret && acc.totpSecret.trim()) {
      secretsMap[acc.id] = acc.totpSecret.trim();
    }
  }

  // Also check modal or quick tool live preview
  const modalSecret = document.getElementById('formTotpSecret')?.value?.trim();
  if (modalSecret) secretsMap['__modal__'] = modalSecret;

  const quickSecret = document.getElementById('quickTotpInput')?.value?.trim();
  if (quickSecret) secretsMap['__quick__'] = quickSecret;

  const res = await window.gvaultAPI.generateBatchTOTP(secretsMap);
  liveTotpMap = res.results || {};
  globalTotpRemaining = res.remaining || 30;
}

function updateLiveTotpDOM() {
  // Update topbar global ring
  const timerEl = document.getElementById('globalTotpTimer');
  const circleEl = document.getElementById('globalTotpCircle');
  if (timerEl && circleEl) {
    timerEl.textContent = `${globalTotpRemaining}s`;
    const circumference = 56.55;
    const offset = circumference - (globalTotpRemaining / 30) * circumference;
    circleEl.style.strokeDashoffset = offset.toFixed(2);
    circleEl.style.stroke = globalTotpRemaining <= 6 ? '#f59e0b' : '#10b981';
  }

  // Update each row's OTP badge in table without full re-render
  document.querySelectorAll('[data-totp-id]').forEach((el) => {
    const id = el.getAttribute('data-totp-id');
    const otpObj = liveTotpMap[id];
    const textSpan = el.querySelector('.otp-code-text');
    if (otpObj && otpObj.code) {
      if (textSpan) textSpan.textContent = formatOtpCode(otpObj.code);
      el.classList.toggle('expiring', globalTotpRemaining <= 6);
    }
  });

  // Update Inspector OTP if open
  const inspOtpEl = document.getElementById('inspLiveOtpCode');
  if (inspOtpEl && selectedAccountId) {
    const otpObj = liveTotpMap[selectedAccountId];
    inspOtpEl.textContent = otpObj?.code ? `${formatOtpCode(otpObj.code)} (${globalTotpRemaining}s)` : 'មិនមាន';
  }

  // Update Modal live OTP preview
  const modalPreview = document.getElementById('formLiveOtpPreview');
  if (modalPreview) {
    const mOtp = liveTotpMap['__modal__'];
    modalPreview.textContent = mOtp?.code ? formatOtpCode(mOtp.code) : '------';
  }

  // Update Quick Tool OTP output
  const quickOutput = document.getElementById('quickTotpOutput');
  if (quickOutput) {
    const qOtp = liveTotpMap['__quick__'];
    quickOutput.textContent = qOtp?.code ? formatOtpCode(qOtp.code) : '------';
  }
}

// ==========================================
// Rendering Functions
// ==========================================
function getFilteredAccounts() {
  return accounts.filter((acc) => {
    // Filter by sidebar selection
    if (activeFilter === 'favorites' && !acc.favorite) return false;
    if (activeFilter === 'has2fa' && (!acc.totpSecret || !acc.totpSecret.trim())) return false;
    if (activeFilter === 'no2fa' && acc.totpSecret && acc.totpSecret.trim()) return false;
    if (activeFilter.startsWith('status:')) {
      const st = activeFilter.split(':')[1];
      if ((acc.status || 'Active') !== st) return false;
    }
    if (activeFilter.startsWith('cat:')) {
      const cat = activeFilter.split(':')[1];
      if ((acc.category || 'Personal') !== cat) return false;
    }

    // Search query
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const hay = [
        acc.email,
        acc.displayName,
        acc.recoveryEmail,
        acc.recoveryPhone,
        acc.category,
        acc.notes,
        acc.chromeProfile,
        acc.proxy
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function renderAll() {
  renderSidebarCountsAndCategories();
  renderKPIs();
  renderTable();
  renderInspector();
}

function renderSidebarCountsAndCategories() {
  const total = accounts.length;
  const favs = accounts.filter((a) => a.favorite).length;
  const has2fa = accounts.filter((a) => a.totpSecret && a.totpSecret.trim()).length;
  const no2fa = total - has2fa;

  document.getElementById('countAll').textContent = total;
  document.getElementById('countFavorites').textContent = favs;
  document.getElementById('countHas2fa').textContent = has2fa;
  document.getElementById('countNo2fa').textContent = no2fa;

  const statusCounts = { Active: 0, Verified: 0, Warmup: 0, Locked: 0 };
  accounts.forEach((a) => {
    const st = a.status || 'Active';
    if (statusCounts[st] !== undefined) statusCounts[st]++;
  });
  document.getElementById('countStatusActive').textContent = statusCounts.Active;
  document.getElementById('countStatusVerified').textContent = statusCounts.Verified;
  document.getElementById('countStatusWarmup').textContent = statusCounts.Warmup;
  document.getElementById('countStatusLocked').textContent = statusCounts.Locked;

  // Categories
  const catContainer = document.getElementById('categoryNavList');
  const catMap = {};
  (settings.categories || []).forEach((c) => (catMap[c] = 0));
  accounts.forEach((a) => {
    const c = a.category || 'Personal';
    catMap[c] = (catMap[c] || 0) + 1;
  });

  catContainer.innerHTML = Object.entries(catMap)
    .map(([cat, count]) => {
      const filterKey = `cat:${cat}`;
      const isActive = activeFilter === filterKey ? 'active' : '';
      return `
        <button class="nav-item ${isActive}" data-filter="${escapeHtml(filterKey)}">
          <div class="nav-item-left">
            ${SVG.folder}
            <span>${escapeHtml(cat)}</span>
          </div>
          <span class="nav-count">${count}</span>
        </button>
      `;
    })
    .join('');

  // Bind click events to category nav buttons
  catContainer.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      setActiveFilter(btn.getAttribute('data-filter'));
    });
  });
}

function renderKPIs() {
  const total = accounts.length;
  const with2fa = accounts.filter((a) => a.totpSecret && a.totpSecret.trim()).length;
  const withRecovery = accounts.filter(
    (a) => (a.recoveryEmail && a.recoveryEmail.trim()) || (a.recoveryPhone && a.recoveryPhone.trim())
  ).length;

  let healthScore = 100;
  if (total > 0) {
    const ratio2fa = with2fa / total;
    const ratioRec = withRecovery / total;
    healthScore = Math.round((ratio2fa * 0.6 + ratioRec * 0.4) * 100);
  }

  document.getElementById('kpiTotal').textContent = total;
  document.getElementById('kpi2FA').textContent = `${with2fa} / ${total}`;
  document.getElementById('kpiRecovery').textContent = `${withRecovery} / ${total}`;
  document.getElementById('kpiHealth').textContent = `${healthScore}%`;
}

function renderTable() {
  const tbody = document.getElementById('accountsTableBody');
  const emptyState = document.getElementById('emptyState');
  const list = getFilteredAccounts();

  if (list.length === 0) {
    tbody.innerHTML = '';
    emptyState.classList.remove('hidden');
    return;
  }
  emptyState.classList.add('hidden');

  tbody.innerHTML = list
    .map((acc) => {
      const initials = (acc.displayName || acc.email || 'G').slice(0, 2).toUpperCase();
      const isSelected = acc.id === selectedAccountId ? 'selected-row' : '';
      const isChecked = checkedAccountIds.has(acc.id) ? 'checked' : '';
      const isMasked = maskAllPasswords && !revealedPasswordIds.has(acc.id);
      const passDisplay = isMasked ? '••••••••••••' : escapeHtml(acc.password || '');

      const otpObj = liveTotpMap[acc.id];
      const hasOtp = otpObj && otpObj.code;
      const otpHtml = hasOtp
        ? `<div class="otp-badge ${globalTotpRemaining <= 6 ? 'expiring' : ''}" data-totp-id="${acc.id}" data-action="copy-otp" title="ចុចដើម្បី Copy កូដ 2FA ផ្ទាល់">
             <span class="otp-code-text">${formatOtpCode(otpObj.code)}</span>
             ${SVG.copy}
           </div>`
        : `<span class="otp-empty">មិនមាន 2FA</span>`;

      const status = acc.status || 'Active';

      return `
        <tr data-id="${acc.id}" class="${isSelected}">
          <td class="col-check">
            <input type="checkbox" class="row-checkbox" data-action="toggle-check" ${isChecked} />
          </td>
          <td class="col-fav">
            <button class="star-btn ${acc.favorite ? 'starred' : ''}" data-action="toggle-star" title="ដាក់ផ្កាយសម្គាល់">
              ${SVG.star}
            </button>
          </td>
          <td>
            <div class="account-cell">
              <div class="account-avatar">${escapeHtml(initials)}</div>
              <div class="account-meta">
                <div class="account-email-row">
                  <span class="account-email" data-action="copy-email" title="ចុចដើម្បី Copy អាសយដ្ឋាន Gmail">${escapeHtml(acc.email)}</span>
                  <button class="mini-icon-btn email-copy-btn" data-action="copy-email" title="Copy អាសយដ្ឋាន Gmail">
                    ${SVG.copy}
                  </button>
                </div>
                <span class="account-sub">${escapeHtml(acc.displayName || 'គណនី Gmail ផ្ទាល់ខ្លួន')}</span>
              </div>
            </div>
          </td>
          <td>
            <div class="cred-pill ${isMasked ? 'masked' : ''}">
              <span>${passDisplay}</span>
              <button class="mini-icon-btn" data-action="toggle-pass" title="បង្ហាញ/លាក់ពាក្យសម្ងាត់" style="width:22px;height:22px;border:none;">
                ${isMasked ? SVG.eye : SVG.eyeOff}
              </button>
              <button class="mini-icon-btn" data-action="copy-pass" title="Copy ពាក្យសម្ងាត់" style="width:22px;height:22px;border:none;">
                ${SVG.copy}
              </button>
            </div>
          </td>
          <td>${otpHtml}</td>
          <td>
            <div class="secret-key-cell" data-action="ignore-row-select">
              <input
                type="text"
                class="inline-secret-input"
                data-secret-input-id="${acc.id}"
                value="${escapeHtml(acc.totpSecret || '')}"
                placeholder="Paste កូដ 2FA/4FA Secret ទីនេះ..."
                title="វាយ ឬ Paste កូដ 2FA/4FA Secret Key ដើម្បីរក្សាទុកស្វ័យប្រវត្តិ"
              />
              <button class="mini-icon-btn" data-action="paste-secret" title="Paste កូដ 2FA/4FA ពី Clipboard ភ្លាមៗ">
                ${SVG.shield}
              </button>
              <button class="mini-icon-btn" data-action="copy-secret" title="Copy កូដ 2FA/4FA Secret Key">
                ${SVG.copy}
              </button>
            </div>
          </td>
          <td class="col-actions">
            <div class="row-actions">
              <button class="mini-icon-btn" data-action="copy-email" title="Copy Gmail">
                ${SVG.mail}
              </button>
              <button class="mini-icon-btn" data-action="launch-chrome" title="បើកក្នុង Chrome Profile ដាច់ដោយឡែក">
                ${SVG.chrome}
              </button>
              <button class="mini-icon-btn" data-action="edit-account" title="កែប្រែគណនី">
                ${SVG.edit}
              </button>
              <button class="mini-icon-btn mini-icon-btn-danger" data-action="delete-account" title="លុបគណនីនេះចេញ">
                ${SVG.trash}
              </button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');

  updateBulkSelectionUI();
}

function renderInspector() {
  const drawer = document.getElementById('inspectorDrawer');
  const body = document.getElementById('inspectorBody');
  const acc = accounts.find((a) => a.id === selectedAccountId);

  if (!acc) {
    drawer.classList.add('hidden');
    return;
  }

  drawer.classList.remove('hidden');
  document.getElementById('inspEmail').textContent = acc.email;

  const otpObj = liveTotpMap[acc.id];
  const otpText = otpObj?.code ? `${formatOtpCode(otpObj.code)} (${globalTotpRemaining}s)` : 'មិនមាន';

  const backupCodes = Array.isArray(acc.backupCodes) ? acc.backupCodes : [];
  const appPasswords = Array.isArray(acc.appPasswords) ? acc.appPasswords : [];

  body.innerHTML = `
    <!-- Quick Launch & Copy Strip -->
    <div style="display:flex; gap:8px;">
      <button class="btn-primary" style="flex:1;" id="inspBtnLaunchChrome">
        ${SVG.chrome}
        <span>បើក Chrome Profile</span>
      </button>
      <button class="btn-secondary" id="inspBtnCopyBundle" title="Copy ទម្រង់ពេញ email|pass|2fa">
        ${SVG.copy}
        <span>Copy Full</span>
      </button>
    </div>

    <!-- Card 1: Credentials & 2FA -->
    <div class="insp-card">
      <div class="insp-card-title">
        <span>ព័ត៌មានសម្ងាត់ & 2FA</span>
        ${SVG.shield}
      </div>
      <div class="insp-field">
        <span class="insp-label">អ៊ីមែល</span>
        <div class="insp-val mono">
          <span>${escapeHtml(acc.email)}</span>
          <button class="mini-icon-btn" data-insp-copy="${escapeHtml(acc.email)}" data-label="Gmail">${SVG.copy}</button>
        </div>
      </div>
      <div class="insp-field">
        <span class="insp-label">ពាក្យសម្ងាត់</span>
        <div class="insp-val mono">
          <span>${escapeHtml(acc.password)}</span>
          <button class="mini-icon-btn" data-insp-copy="${escapeHtml(acc.password)}" data-label="Password">${SVG.copy}</button>
        </div>
      </div>
      <div class="insp-field">
        <span class="insp-label">កូដ 2FA ផ្ទាល់</span>
        <div class="insp-val mono" style="color:#34d399;font-weight:700;">
          <span id="inspLiveOtpCode">${otpText}</span>
          ${otpObj?.code ? `<button class="mini-icon-btn" id="inspBtnCopyLiveOtp">${SVG.copy}</button>` : ''}
        </div>
      </div>
      <div class="insp-field">
        <span class="insp-label">2FA Secret</span>
        <div class="insp-val mono">
          <span>${escapeHtml(acc.totpSecret || '—')}</span>
          ${acc.totpSecret ? `<button class="mini-icon-btn" data-insp-copy="${escapeHtml(acc.totpSecret)}" data-label="2FA Secret">${SVG.copy}</button>` : ''}
        </div>
      </div>
    </div>

    <!-- Card 2: Recovery & Identity -->
    <div class="insp-card">
      <div class="insp-card-title">
        <span>ការទាញយកគណនី & អត្តសញ្ញាណ</span>
        ${SVG.mail}
      </div>
      <div class="insp-field">
        <span class="insp-label">Recovery Email</span>
        <div class="insp-val">
          <span>${escapeHtml(acc.recoveryEmail || '—')}</span>
          ${acc.recoveryEmail ? `<button class="mini-icon-btn" data-insp-copy="${escapeHtml(acc.recoveryEmail)}" data-label="Recovery Email">${SVG.copy}</button>` : ''}
        </div>
      </div>
      <div class="insp-field">
        <span class="insp-label">លេខទូរសព្ទ</span>
        <div class="insp-val">
          <span>${escapeHtml(acc.recoveryPhone || '—')}</span>
          ${acc.recoveryPhone ? `<button class="mini-icon-btn" data-insp-copy="${escapeHtml(acc.recoveryPhone)}" data-label="លេខទូរសព្ទ">${SVG.copy}</button>` : ''}
        </div>
      </div>
      <div class="insp-field">
        <span class="insp-label">ថ្ងៃខែឆ្នាំកំណើត (DOB)</span>
        <span class="insp-val mono">${escapeHtml(acc.dob || '—')}</span>
      </div>
      <div class="insp-field">
        <span class="insp-label">ថ្ងៃបង្កើតគណនី</span>
        <span class="insp-val mono">${escapeHtml(acc.createdAtDate || '—')}</span>
      </div>
      <div class="insp-field">
        <span class="insp-label">Chrome Profile</span>
        <span class="insp-val mono">${escapeHtml(acc.chromeProfile || 'Default')}</span>
      </div>
      <div class="insp-field">
        <span class="insp-label">Proxy IP</span>
        <span class="insp-val mono">${escapeHtml(acc.proxy || 'Direct Connection')}</span>
      </div>
    </div>

    <!-- Card 3: 8-Digit Backup Codes -->
    <div class="insp-card">
      <div class="insp-card-title">
        <span>កូដជំនួស 8 ខ្ទង់ (BACKUP CODES)</span>
        <span>${backupCodes.filter((b) => !b.used).length}/${backupCodes.length} នៅសល់</span>
      </div>
      ${
        backupCodes.length > 0
          ? `<div class="backup-codes-grid">
              ${backupCodes
                .map(
                  (bc, idx) => `
                  <div class="backup-code-chip ${bc.used ? 'used' : ''}" data-bc-idx="${idx}" title="ចុចឆ្វេងដើម្បី Copy / ចុចស្តាំដើម្បីគូសចំណាំថាប្រើរួច">
                    <span>${escapeHtml(bc.code)}</span>
                    ${SVG.copy}
                  </div>
                `
                )
                .join('')}
             </div>
             <small style="display:block;margin-top:6px;color:var(--text-muted);font-size:11px;">* ចុចឆ្វេងដើម្បី Copy កូដ | ចុចម៉ៅស្តាំ (Right-click) ដើម្បីគូសចំណាំថាប្រើរួច</small>`
          : `<span style="color:var(--text-muted);font-size:12px;">មិនមានកូដ Backup ត្រូវបានរក្សាទុកទេ</span>`
      }
    </div>

    <!-- Card 4: App Passwords & Notes -->
    <div class="insp-card">
      <div class="insp-card-title">
        <span>APP PASSWORDS & កំណត់ចំណាំ</span>
      </div>
      ${
        appPasswords.length > 0
          ? appPasswords
              .map(
                (ap) => `
              <div class="insp-field">
                <span class="insp-label">${escapeHtml(ap.name)}</span>
                <div class="insp-val mono">
                  <span>${escapeHtml(ap.code)}</span>
                  <button class="mini-icon-btn" data-insp-copy="${escapeHtml(ap.code)}" data-label="App Password">${SVG.copy}</button>
                </div>
              </div>
            `
              )
              .join('')
          : ''
      }
      <div style="margin-top:6px;font-size:12.5px;color:var(--text-secondary);white-space:pre-wrap;">${escapeHtml(
        acc.notes || 'មិនមានកំណត់ចំណាំបន្ថែមទេ។'
      )}</div>
    </div>
  `;

  // Bind inspector buttons
  body.querySelectorAll('[data-insp-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      copyText(btn.getAttribute('data-insp-copy'), btn.getAttribute('data-label'));
    });
  });

  const btnLiveOtp = document.getElementById('inspBtnCopyLiveOtp');
  if (btnLiveOtp) {
    btnLiveOtp.addEventListener('click', () => {
      const code = liveTotpMap[acc.id]?.code;
      if (code) copyText(code, 'កូដ 2FA OTP');
    });
  }

  document.getElementById('inspBtnLaunchChrome')?.addEventListener('click', () => {
    launchAccountChrome(acc);
  });

  document.getElementById('inspBtnCopyBundle')?.addEventListener('click', () => {
    const bundle = `${acc.email}|${acc.password}|${acc.totpSecret || ''}|${acc.recoveryEmail || ''}|${acc.recoveryPhone || ''}`;
    copyText(bundle, 'ទិន្នន័យគណនីពេញ');
  });

  body.querySelectorAll('[data-bc-idx]').forEach((chip) => {
    const idx = Number(chip.getAttribute('data-bc-idx'));
    chip.addEventListener('click', () => {
      copyText(acc.backupCodes[idx].code, 'Backup Code');
    });
    chip.addEventListener('contextmenu', async (e) => {
      e.preventDefault();
      acc.backupCodes[idx].used = !acc.backupCodes[idx].used;
      await window.gvaultAPI.saveAccounts(accounts);
      renderInspector();
    });
  });
}

function updateBulkSelectionUI() {
  const validIds = new Set(accounts.map((a) => a.id));
  for (const id of [...checkedAccountIds]) {
    if (!validIds.has(id)) checkedAccountIds.delete(id);
  }

  const btnDeleteSelected = document.getElementById('btnDeleteSelected');
  const countLabel = document.getElementById('selectedCountLabel');
  const checkAll = document.getElementById('checkAllRows');

  if (countLabel) countLabel.textContent = checkedAccountIds.size;
  if (btnDeleteSelected) {
    btnDeleteSelected.classList.toggle('hidden', checkedAccountIds.size === 0);
  }

  const visibleList = getFilteredAccounts();
  if (checkAll) {
    checkAll.checked =
      visibleList.length > 0 && visibleList.every((acc) => checkedAccountIds.has(acc.id));
  }
}

function openDeleteConfirmation(idsToDelete) {
  if (!idsToDelete || idsToDelete.length === 0) return;
  pendingDeleteIds = [...idsToDelete];

  const modal = document.getElementById('deleteConfirmModal');
  const msg = document.getElementById('deleteConfirmMessage');

  if (pendingDeleteIds.length === 1) {
    const target = accounts.find((a) => a.id === pendingDeleteIds[0]);
    msg.textContent = `តើអ្នកពិតជាចង់លុបគណនី Gmail "${target ? target.email : ''}" ចេញពីប្រព័ន្ធមែនទេ?`;
  } else {
    msg.textContent = `តើអ្នកពិតជាចង់លុបគណនី Gmail ចំនួន ${pendingDeleteIds.length} ដែលបានជ្រើសរើសចេញពីប្រព័ន្ធមែនទេ?`;
  }

  modal.classList.remove('hidden');
}

function closeDeleteConfirmation() {
  pendingDeleteIds = [];
  document.getElementById('deleteConfirmModal').classList.add('hidden');
}

// ==========================================
// Actions & Modals
// ==========================================
function setActiveFilter(filter) {
  activeFilter = filter;
  document.querySelectorAll('.sidebar .nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-filter') === filter);
  });
  renderTable();
}

async function launchAccountChrome(acc) {
  const profileName = acc.chromeProfile || `Profile_${acc.email.split('@')[0]}`;
  const res = await window.gvaultAPI.launchChromeProfile(profileName, acc.proxy);
  if (res.ok) {
    showToast(`កំពុងបើក Chrome Profile: ${profileName}`);
  } else {
    alert(res.error || 'មិនអាចបើក Chrome បានទេ');
  }
}

function openAccountModal(accountToEdit = null) {
  const modal = document.getElementById('accountModal');
  const title = document.getElementById('modalFormTitle');

  if (accountToEdit) {
    title.textContent = 'កែប្រែព័ត៌មានគណនី Gmail';
    document.getElementById('formAccountId').value = accountToEdit.id;
    document.getElementById('formEmail').value = accountToEdit.email || '';
    document.getElementById('formDisplayName').value = accountToEdit.displayName || '';
    document.getElementById('formPassword').value = accountToEdit.password || '';
    document.getElementById('formTotpSecret').value = accountToEdit.totpSecret || '';
    document.getElementById('formRecoveryEmail').value = accountToEdit.recoveryEmail || '';
    document.getElementById('formRecoveryPhone').value = accountToEdit.recoveryPhone || '';
    document.getElementById('formDob').value = accountToEdit.dob || '';
    document.getElementById('formCategory').value = accountToEdit.category || 'Work';
    document.getElementById('formStatus').value = accountToEdit.status || 'Active';
    document.getElementById('formCreatedAtDate').value = accountToEdit.createdAtDate || '';
    document.getElementById('formChromeProfile').value = accountToEdit.chromeProfile || '';
    document.getElementById('formProxy').value = accountToEdit.proxy || '';
    document.getElementById('formBackupCodes').value = (accountToEdit.backupCodes || [])
      .map((b) => b.code)
      .join('\n');
    document.getElementById('formAppPasswords').value = (accountToEdit.appPasswords || [])
      .map((ap) => `${ap.name}: ${ap.code}`)
      .join('\n');
    document.getElementById('formNotes').value = accountToEdit.notes || '';
  } else {
    title.textContent = 'បន្ថែមគណនី Gmail ថ្មី';
    document.getElementById('accountForm').reset();
    document.getElementById('formAccountId').value = '';
    document.getElementById('formCreatedAtDate').value = new Date().toISOString().slice(0, 10);
  }

  modal.classList.remove('hidden');
  refreshTotpCodes().then(updateLiveTotpDOM);
}

function closeAccountModal() {
  document.getElementById('accountModal').classList.add('hidden');
}

function setupEventListeners() {
  // Custom Window Controls
  document.getElementById('btnMinimize').addEventListener('click', () => window.gvaultAPI.minimizeWindow());
  document.getElementById('btnMaximize').addEventListener('click', () => window.gvaultAPI.maximizeWindow());
  document.getElementById('btnClose').addEventListener('click', () => window.gvaultAPI.closeWindow());

  // Sidebar Filters
  document.querySelectorAll('.sidebar .nav-item[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => setActiveFilter(btn.getAttribute('data-filter')));
  });

  // Search Box + Ctrl+K
  const searchInput = document.getElementById('searchInput');
  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value.trim();
    renderTable();
  });

  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      searchInput.focus();
    }
  });

  // Toggle Mask All Passwords
  const btnToggleMaskAll = document.getElementById('btnToggleMaskAll');
  btnToggleMaskAll.addEventListener('click', () => {
    maskAllPasswords = !maskAllPasswords;
    revealedPasswordIds.clear();
    btnToggleMaskAll.classList.toggle('active', !maskAllPasswords);
    renderTable();
  });

  // Table Click Delegation
  document.getElementById('accountsTableBody').addEventListener('click', async (e) => {
    const tr = e.target.closest('tr[data-id]');
    if (!tr) return;
    const id = tr.getAttribute('data-id');
    const acc = accounts.find((a) => a.id === id);
    if (!acc) return;

    const actionEl = e.target.closest('[data-action]');
    if (actionEl) {
      e.stopPropagation();
      const action = actionEl.getAttribute('data-action');
      if (action === 'toggle-check') {
        if (checkedAccountIds.has(id)) checkedAccountIds.delete(id);
        else checkedAccountIds.add(id);
        updateBulkSelectionUI();
      } else if (action === 'toggle-star') {
        acc.favorite = !acc.favorite;
        await window.gvaultAPI.saveAccounts(accounts);
        renderAll();
      } else if (action === 'toggle-pass') {
        if (revealedPasswordIds.has(id)) revealedPasswordIds.delete(id);
        else revealedPasswordIds.add(id);
        renderTable();
      } else if (action === 'copy-pass') {
        copyText(acc.password, 'ពាក្យសម្ងាត់');
      } else if (action === 'copy-otp') {
        const otp = liveTotpMap[id]?.code;
        if (otp) copyText(otp, 'កូដ 2FA OTP');
      } else if (action === 'copy-email') {
        copyText(acc.email, 'អាសយដ្ឋាន Gmail');
      } else if (action === 'copy-secret') {
        if (acc.totpSecret) copyText(acc.totpSecret, 'កូដ 2FA/4FA Secret Key');
        else showToast('មិនទាន់មានកូដ 2FA/4FA Secret នៅឡើយទេ');
      } else if (action === 'paste-secret') {
        const clipText = await window.gvaultAPI.readClipboard();
        const cleaned = String(clipText || '').trim().replace(/\s+/g, '');
        if (cleaned) {
          acc.totpSecret = cleaned;
          await window.gvaultAPI.saveAccounts(accounts);
          await refreshTotpCodes();
          renderAll();
          showToast('បាន Paste និងរក្សាទុកកូដ 2FA/4FA រួចរាល់');
        }
      } else if (action === 'ignore-row-select') {
        return;
      } else if (action === 'launch-chrome') {
        launchAccountChrome(acc);
      } else if (action === 'edit-account') {
        openAccountModal(acc);
      } else if (action === 'delete-account') {
        openDeleteConfirmation([id]);
      }
      return;
    }

    // Select Row to Open Inspector
    selectedAccountId = id;
    renderTable();
    renderInspector();
  });

  // Inline 2FA/4FA Secret Input Change (Auto-save & Live OTP Refresh)
  document.getElementById('accountsTableBody').addEventListener('change', async (e) => {
    const input = e.target.closest('input[data-secret-input-id]');
    if (!input) return;
    const id = input.getAttribute('data-secret-input-id');
    const acc = accounts.find((a) => a.id === id);
    if (!acc) return;

    acc.totpSecret = input.value.trim().replace(/\s+/g, '');
    input.value = acc.totpSecret;
    await window.gvaultAPI.saveAccounts(accounts);
    await refreshTotpCodes();
    renderAll();
    showToast('បានរក្សាទុកកូដ 2FA/4FA រួចរាល់');
  });

  // Inspector Header Buttons
  document.getElementById('btnInspClose').addEventListener('click', () => {
    selectedAccountId = null;
    renderTable();
    renderInspector();
  });

  document.getElementById('btnInspEdit').addEventListener('click', () => {
    const acc = accounts.find((a) => a.id === selectedAccountId);
    if (acc) openAccountModal(acc);
  });

  document.getElementById('btnInspDelete').addEventListener('click', () => {
    if (!selectedAccountId) return;
    openDeleteConfirmation([selectedAccountId]);
  });

  // Check All & Bulk Delete
  document.getElementById('checkAllRows')?.addEventListener('change', (e) => {
    const visible = getFilteredAccounts();
    if (e.target.checked) {
      visible.forEach((acc) => checkedAccountIds.add(acc.id));
    } else {
      visible.forEach((acc) => checkedAccountIds.delete(acc.id));
    }
    renderTable();
  });

  document.getElementById('btnDeleteSelected')?.addEventListener('click', () => {
    if (checkedAccountIds.size > 0) {
      openDeleteConfirmation([...checkedAccountIds]);
    }
  });

  document.getElementById('btnCloseDeleteModal')?.addEventListener('click', closeDeleteConfirmation);
  document.getElementById('btnCancelDelete')?.addEventListener('click', closeDeleteConfirmation);

  document.getElementById('btnConfirmDeleteNow')?.addEventListener('click', async () => {
    if (pendingDeleteIds.length === 0) return;
    const toRemove = new Set(pendingDeleteIds);
    const removedCount = toRemove.size;

    accounts = accounts.filter((a) => !toRemove.has(a.id));
    for (const id of toRemove) {
      checkedAccountIds.delete(id);
      if (selectedAccountId === id) selectedAccountId = null;
    }

    await window.gvaultAPI.saveAccounts(accounts);
    closeDeleteConfirmation();
    renderAll();
    showToast(`បានលុបគណនីចំនួន ${removedCount} រួចរាល់`);
  });

  // Add / Edit Account Modal
  document.getElementById('btnAddAccount').addEventListener('click', () => openAccountModal(null));
  document.getElementById('btnCloseAccountModal').addEventListener('click', closeAccountModal);
  document.getElementById('btnCancelAccountModal').addEventListener('click', closeAccountModal);

  document.getElementById('btnGenRandomPass').addEventListener('click', () => {
    document.getElementById('formPassword').value = generateStrongPassword(16);
  });

  document.getElementById('formTotpSecret').addEventListener('input', async () => {
    await refreshTotpCodes();
    updateLiveTotpDOM();
  });

  document.getElementById('accountForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const editId = document.getElementById('formAccountId').value;

    const rawBackup = document
      .getElementById('formBackupCodes')
      .value.split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const rawAppPass = document
      .getElementById('formAppPasswords')
      .value.split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((line, i) => {
        const idx = line.indexOf(':');
        if (idx !== -1) {
          return {
            id: `ap-${i}`,
            name: line.slice(0, idx).trim(),
            code: line.slice(idx + 1).trim()
          };
        }
        return { id: `ap-${i}`, name: `App Key ${i + 1}`, code: line };
      });

    const payload = {
      id: editId || window.crypto.randomUUID(),
      email: document.getElementById('formEmail').value.trim(),
      displayName: document.getElementById('formDisplayName').value.trim(),
      password: document.getElementById('formPassword').value,
      totpSecret: document.getElementById('formTotpSecret').value.trim().replace(/\s+/g, ''),
      recoveryEmail: document.getElementById('formRecoveryEmail').value.trim(),
      recoveryPhone: document.getElementById('formRecoveryPhone').value.trim(),
      dob: document.getElementById('formDob').value,
      category: document.getElementById('formCategory').value,
      status: document.getElementById('formStatus').value,
      createdAtDate: document.getElementById('formCreatedAtDate').value,
      chromeProfile: document.getElementById('formChromeProfile').value.trim(),
      proxy: document.getElementById('formProxy').value.trim(),
      backupCodes: rawBackup.map((code) => ({ code, used: false })),
      appPasswords: rawAppPass,
      notes: document.getElementById('formNotes').value.trim(),
      updatedAt: new Date().toISOString()
    };

    if (editId) {
      const idx = accounts.findIndex((a) => a.id === editId);
      if (idx !== -1) {
        payload.favorite = accounts[idx].favorite;
        accounts[idx] = payload;
      }
    } else {
      payload.favorite = false;
      accounts.unshift(payload);
      selectedAccountId = payload.id;
    }

    await window.gvaultAPI.saveAccounts(accounts);
    await refreshTotpCodes();
    closeAccountModal();
    renderAll();
    showToast('បានរក្សាទុកគណនី Gmail រួចរាល់');
  });

  // Bulk Import Modal
  const importModal = document.getElementById('importModal');
  document.getElementById('btnBulkImport').addEventListener('click', () => {
    document.getElementById('importRawText').value = '';
    importModal.classList.remove('hidden');
  });
  document.getElementById('btnCloseImportModal').addEventListener('click', () => importModal.classList.add('hidden'));
  document.getElementById('btnCancelImport').addEventListener('click', () => importModal.classList.add('hidden'));

  document.getElementById('btnConfirmImport').addEventListener('click', async () => {
    const raw = document.getElementById('importRawText').value.trim();
    if (!raw) return;
    const defCat = document.getElementById('importDefaultCategory').value;
    const defStatus = document.getElementById('importDefaultStatus').value;

    let importedCount = 0;

    // Check if JSON array
    if (raw.startsWith('[')) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          parsed.forEach((item) => {
            if (item.email) {
              accounts.unshift({
                ...item,
                id: window.crypto.randomUUID(),
                updatedAt: new Date().toISOString()
              });
              importedCount++;
            }
          });
        }
      } catch (e) {
        alert('ទម្រង់ JSON មិនត្រឹមត្រូវទេ');
        return;
      }
    } else {
      const lines = raw.split('\n').map((l) => l.trim()).filter(Boolean);
      for (const line of lines) {
        const delimiter = line.includes('|') ? '|' : line.includes(';') ? ';' : line.includes(',') ? ',' : ':';
        const parts = line.split(delimiter).map((p) => p.trim());
        if (parts.length >= 2 && parts[0].includes('@')) {
          accounts.unshift({
            id: window.crypto.randomUUID(),
            email: parts[0],
            displayName: parts[0].split('@')[0],
            password: parts[1] || '',
            totpSecret: (parts[2] || '').replace(/\s+/g, ''),
            recoveryEmail: parts[3] || '',
            recoveryPhone: parts[4] || '',
            dob: '',
            category: defCat,
            status: defStatus,
            createdAtDate: new Date().toISOString().slice(0, 10),
            chromeProfile: `Profile_${parts[0].split('@')[0]}`,
            proxy: parts[5] || '',
            backupCodes: [],
            appPasswords: [],
            notes: 'Imported via Bulk Import',
            favorite: false,
            updatedAt: new Date().toISOString()
          });
          importedCount++;
        }
      }
    }

    if (importedCount > 0) {
      await window.gvaultAPI.saveAccounts(accounts);
      await refreshTotpCodes();
      importModal.classList.add('hidden');
      renderAll();
      showToast(`បាន Import គណនីចំនួន ${importedCount} ដោយជោគជ័យ`);
    } else {
      alert('រកមិនឃើញទម្រង់គណនីត្រឹមត្រូវទេ។ សូមប្រើទម្រង់ email|password|2fa_secret');
    }
  });

  // Export Backup
  document.getElementById('btnExportData').addEventListener('click', async () => {
    const jsonStr = JSON.stringify(accounts, null, 2);
    const dateTag = new Date().toISOString().slice(0, 10);
    const res = await window.gvaultAPI.exportFile(jsonStr, `gvault-accounts-${dateTag}.json`);
    if (res.ok) {
      showToast('បាន Export ទិន្នន័យ Backup រួចរាល់');
    }
  });

  // Quick 2FA & Password Generator Modal
  const quickModal = document.getElementById('quickToolModal');
  document.getElementById('btnQuickGenerator').addEventListener('click', () => {
    document.getElementById('quickGenPassOutput').value = generateStrongPassword(18);
    quickModal.classList.remove('hidden');
  });
  document.getElementById('btnCloseQuickTool').addEventListener('click', () => quickModal.classList.add('hidden'));

  document.getElementById('quickTotpInput').addEventListener('input', async () => {
    await refreshTotpCodes();
    updateLiveTotpDOM();
  });

  document.getElementById('btnCopyQuickTotp').addEventListener('click', () => {
    const code = liveTotpMap['__quick__']?.code;
    if (code) copyText(code, 'កូដ 2FA OTP');
  });

  document.getElementById('btnRegenQuickPass').addEventListener('click', () => {
    document.getElementById('quickGenPassOutput').value = generateStrongPassword(18);
  });

  document.getElementById('btnCopyQuickPass').addEventListener('click', () => {
    copyText(document.getElementById('quickGenPassOutput').value, 'ពាក្យសម្ងាត់ថ្មី');
  });

  // Settings Modal
  const settingsModal = document.getElementById('settingsModal');
  document.getElementById('btnOpenSettings').addEventListener('click', () => {
    document.getElementById('settingClipboardSeconds').value = settings.autoClearClipboardSeconds ?? 30;
    document.getElementById('settingChromePath').value = settings.chromeExecutablePath || '';
    settingsModal.classList.remove('hidden');
  });
  document.getElementById('btnCloseSettingsModal').addEventListener('click', () => settingsModal.classList.add('hidden'));

  document.getElementById('btnOpenVaultFolder').addEventListener('click', () => {
    window.gvaultAPI.openDataFolder();
  });

  document.getElementById('btnSaveSettings').addEventListener('click', async () => {
    settings.autoClearClipboardSeconds = Number(document.getElementById('settingClipboardSeconds').value) || 0;
    settings.chromeExecutablePath = document.getElementById('settingChromePath').value.trim();
    await window.gvaultAPI.saveSettings(settings);
    settingsModal.classList.add('hidden');
    showToast('បានរក្សាទុកការកំណត់រួចរាល់');
  });

  // GitHub Auto-Update Modal Events
  const updateModal = document.getElementById('updateModal');
  const openUpdateModal = (triggerCheck = false) => {
    updateModal.classList.remove('hidden');
    if (triggerCheck) {
      window.gvaultAPI.checkForUpdates();
    }
  };

  document.getElementById('btnTitlebarUpdate')?.addEventListener('click', () => {
    const hasUpdate = document.getElementById('btnTitlebarUpdate').classList.contains('has-update');
    openUpdateModal(!hasUpdate);
  });

  document.getElementById('btnCheckUpdateSettings')?.addEventListener('click', () => {
    settingsModal.classList.add('hidden');
    openUpdateModal(true);
  });

  document.getElementById('btnCloseUpdateModal')?.addEventListener('click', () => {
    updateModal.classList.add('hidden');
  });
  document.getElementById('btnUpdateCloseFooter')?.addEventListener('click', () => {
    updateModal.classList.add('hidden');
  });

  document.getElementById('btnUpdateCheckAgain')?.addEventListener('click', () => {
    window.gvaultAPI.checkForUpdates();
  });

  document.getElementById('btnUpdateDownload')?.addEventListener('click', () => {
    document.getElementById('btnUpdateDownload').classList.add('hidden');
    document.getElementById('updateProgressWrap').classList.remove('hidden');
    document.getElementById('updateModalMessage').textContent = 'កំពុងទាញយក Version ថ្មីពី GitHub...';
    window.gvaultAPI.downloadUpdate();
  });

  document.getElementById('btnUpdateInstall')?.addEventListener('click', () => {
    window.gvaultAPI.installUpdate();
  });

  // Telegram Channel Link
  document.getElementById('btnTelegramChannel')?.addEventListener('click', () => {
    window.gvaultAPI.openExternalUrl('https://t.me/+72VONxQ8TAoxYzk9');
  });
}

// ==========================================
// GitHub Auto-Updater UI Controller
// ==========================================
let currentAppVersion = '1.0.0';
let lastPromptedUpdateVersion = null;

async function initAutoUpdaterUI() {
  if (!window.gvaultAPI?.getUpdaterInfo) return;
  const info = await window.gvaultAPI.getUpdaterInfo();
  currentAppVersion = info?.version || '1.0.0';

  const verText = `v${currentAppVersion}`;
  const badge = document.getElementById('appVersionBadge');
  const settingsVer = document.getElementById('settingsCurrentVersion');
  const modalCurVer = document.getElementById('updateModalCurrentVer');
  if (badge) badge.textContent = verText;
  if (settingsVer) settingsVer.textContent = verText;
  if (modalCurVer) modalCurVer.textContent = verText;

  window.gvaultAPI.onUpdaterStatus((data) => {
    handleUpdaterStatus(data);
  });
}

function handleUpdaterStatus(data) {
  const pillBtn = document.getElementById('btnTitlebarUpdate');
  const pillText = document.getElementById('titlebarUpdateText');
  const settingsSub = document.getElementById('settingsUpdateStatus');

  const modalNewVer = document.getElementById('updateModalNewVer');
  const modalMsg = document.getElementById('updateModalMessage');
  const progressWrap = document.getElementById('updateProgressWrap');
  const progressFill = document.getElementById('updateProgressFill');
  const progressPercent = document.getElementById('updateProgressPercent');
  const progressLabel = document.getElementById('updateProgressLabel');
  const notesBox = document.getElementById('updateNotesBox');

  const btnCheck = document.getElementById('btnUpdateCheckAgain');
  const btnDownload = document.getElementById('btnUpdateDownload');
  const btnInstall = document.getElementById('btnUpdateInstall');

  if (!data || !data.status) return;

  if (data.status === 'checking') {
    if (pillText) pillText.textContent = 'Checking...';
    if (settingsSub) settingsSub.textContent = 'កំពុងពិនិត្យមើល Version ថ្មី...';
    if (modalMsg) modalMsg.textContent = 'កំពុងភ្ជាប់ទៅ GitHub Releases ដើម្បីពិនិត្យមើល Version ថ្មី...';
    progressWrap?.classList.add('hidden');
    btnDownload?.classList.add('hidden');
    btnInstall?.classList.add('hidden');
    btnCheck?.classList.add('hidden');
  } else if (data.status === 'available') {
    const newVer = `v${data.version}`;
    if (pillBtn) pillBtn.classList.add('has-update');
    if (pillText) pillText.textContent = `Update ${newVer}`;
    if (settingsSub) settingsSub.textContent = `មាន Version ថ្មី ${newVer} អាចទាញយកបាន`;
    if (modalNewVer) modalNewVer.textContent = newVer;
    if (modalMsg) modalMsg.textContent = `រកឃើញ Version ថ្មី (${newVer}) នៅលើ GitHub! ចុច «ទាញយកការអាប់ដេត» ដើម្បីអាប់ដេតដោយស្វ័យប្រវត្តិ។`;

    if (data.releaseNotes && notesBox) {
      notesBox.textContent = data.releaseNotes.replace(/<[^>]+>/g, '');
      notesBox.classList.remove('hidden');
    } else {
      notesBox?.classList.add('hidden');
    }

    progressWrap?.classList.add('hidden');
    btnCheck?.classList.add('hidden');
    btnDownload?.classList.remove('hidden');
    btnInstall?.classList.add('hidden');

    // Automatically open the Update Popup Modal inside the app when a new version is found
    if (lastPromptedUpdateVersion !== data.version) {
      lastPromptedUpdateVersion = data.version;
      document.getElementById('updateModal')?.classList.remove('hidden');
    }
    showToast(`មាន Version ថ្មី ${newVer} អាចអាប់ដេតបាន!`);
  } else if (data.status === 'not-available') {
    if (pillBtn) pillBtn.classList.remove('has-update');
    if (pillText) pillText.textContent = 'Up to date';
    if (settingsSub) settingsSub.textContent = 'កម្មវិធីរបស់អ្នកជា Version ចុងក្រោយបំផុតហើយ';
    if (modalNewVer) modalNewVer.textContent = `v${currentAppVersion}`;
    if (modalMsg) modalMsg.textContent = 'កម្មវិធី GVault របស់អ្នកគឺជា Version ចុងក្រោយបំផុតរួចហើយ។';
    progressWrap?.classList.add('hidden');
    notesBox?.classList.add('hidden');
    btnDownload?.classList.add('hidden');
    btnInstall?.classList.add('hidden');
    btnCheck?.classList.remove('hidden');
  } else if (data.status === 'downloading') {
    const pct = data.percent || 0;
    const speedMb = data.bytesPerSecond ? (data.bytesPerSecond / (1024 * 1024)).toFixed(2) : '0.00';
    const transferredMb = data.transferred ? (data.transferred / (1024 * 1024)).toFixed(2) : '0.00';
    const totalMb = data.total ? (data.total / (1024 * 1024)).toFixed(2) : '0.00';
    if (pillText) pillText.textContent = `Downloading ${pct}%`;
    progressWrap?.classList.remove('hidden');
    if (progressFill) progressFill.style.width = `${pct}%`;
    if (progressPercent) progressPercent.textContent = `${pct}%`;
    if (progressLabel) {
      progressLabel.textContent = `កំពុងទាញយកផ្នែកថ្មី... ${transferredMb} / ${totalMb} MB (${speedMb} MB/s)`;
    }
    btnCheck?.classList.add('hidden');
    btnDownload?.classList.add('hidden');
    btnInstall?.classList.add('hidden');
  } else if (data.status === 'downloaded') {
    const newVer = `v${data.version}`;
    if (pillBtn) pillBtn.classList.add('has-update');
    if (pillText) pillText.textContent = `Install ${newVer}`;
    if (settingsSub) settingsSub.textContent = `បានទាញយក ${newVer} រួចរាល់ — រួចរាល់សម្រាប់ដំឡើង`;
    if (modalNewVer) modalNewVer.textContent = newVer;
    if (modalMsg) modalMsg.textContent = `បានទាញយក Version ${newVer} រួចរាល់! ចុចប៊ូតុងខាងក្រោមដើម្បីបិទបើកកម្មវិធីឡើងវិញ និងដំឡើងដោយស្វ័យប្រវត្តិ (ទិន្នន័យ Gmail របស់អ្នកនឹងមិនបាត់បង់ទេ)។`;
    progressWrap?.classList.add('hidden');
    btnCheck?.classList.add('hidden');
    btnDownload?.classList.add('hidden');
    btnInstall?.classList.remove('hidden');
    document.getElementById('updateModal')?.classList.remove('hidden');
    showToast(`ទាញយក ${newVer} រួចរាល់! អាចចុចដំឡើងបាន`);
  } else if (data.status === 'dev-mode') {
    if (pillText) pillText.textContent = 'Dev Mode';
    if (settingsSub) settingsSub.textContent = 'កំពុងរត់ក្នុង Development Mode';
    if (modalNewVer) modalNewVer.textContent = `v${currentAppVersion}`;
    if (modalMsg) modalMsg.textContent = data.message || 'Auto-Update ដំណើរការតែលើកម្មវិធី .exe ប៉ុណ្ណោះ។';
    progressWrap?.classList.add('hidden');
    btnDownload?.classList.add('hidden');
    btnInstall?.classList.add('hidden');
    btnCheck?.classList.remove('hidden');
  } else if (data.status === 'error') {
    if (pillText) pillText.textContent = 'Check Update';
    if (settingsSub) settingsSub.textContent = 'មិនអាចពិនិត្យការអាប់ដេតបានទេ';
    if (modalMsg) modalMsg.textContent = `មានបញ្ហាក្នុងការពិនិត្យការអាប់ដេត៖ ${data.message || 'Unknown error'}`;
    progressWrap?.classList.add('hidden');
    btnDownload?.classList.add('hidden');
    btnInstall?.classList.add('hidden');
    btnCheck?.classList.remove('hidden');
  }
}

window.addEventListener('DOMContentLoaded', initApp);
