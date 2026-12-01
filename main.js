const { app, BrowserWindow, ipcMain, clipboard, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { spawn } = require('child_process');
const { autoUpdater } = require('electron-updater');

let mainWindow;
let clipboardTimer = null;

// Use AppData when installed (.exe) so data is writable & preserved across updates;
// keep portable folder inside project directory during development
const DATA_DIR = app.isPackaged
  ? path.join(app.getPath('appData'), 'GVaultData')
  : path.join(__dirname, 'GVaultData');
const CACHE_DIR = path.join(DATA_DIR, '.runtime_cache');
const ACCOUNTS_FILE = path.join(DATA_DIR, 'accounts.json');
const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');
const PROFILES_DIR = path.join(DATA_DIR, 'ChromeProfiles');

function ensureDirectories() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }
  if (!fs.existsSync(PROFILES_DIR)) {
    fs.mkdirSync(PROFILES_DIR, { recursive: true });
  }
}

// Configure Chromium cache paths and prevent multiple instance lock conflicts
ensureDirectories();
app.setPath('userData', CACHE_DIR);
app.setPath('sessionData', path.join(CACHE_DIR, 'SessionData'));
app.commandLine.appendSwitch('disk-cache-dir', path.join(CACHE_DIR, 'DiskCache'));
app.commandLine.appendSwitch('disable-gpu-shader-disk-cache');

const gotSingleLock = app.requestSingleInstanceLock();
if (!gotSingleLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
}

// ==========================================
// RFC 6238 TOTP (2FA) Implementation in Node
// ==========================================
function base32ToBuffer(base32) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const cleaned = String(base32 || '')
    .toUpperCase()
    .replace(/[\s\-=]+/g, '');
  if (!cleaned) return Buffer.alloc(0);

  let bits = '';
  for (let i = 0; i < cleaned.length; i++) {
    const val = alphabet.indexOf(cleaned[i]);
    if (val === -1) continue;
    bits += val.toString(2).padStart(5, '0');
  }

  const bytes = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    bytes.push(parseInt(bits.substring(i, i + 8), 2));
  }
  return Buffer.from(bytes);
}

function generateTOTP(secret, timestamp = Date.now()) {
  try {
    const key = base32ToBuffer(secret);
    if (key.length === 0) return null;

    const epoch = Math.floor(timestamp / 1000);
    const timeStep = 30;
    const counter = Math.floor(epoch / timeStep);
    const remaining = timeStep - (epoch % timeStep);

    const counterBuf = Buffer.alloc(8);
    counterBuf.writeBigInt64BE(BigInt(counter), 0);

    const hmac = crypto.createHmac('sha1', key);
    hmac.update(counterBuf);
    const digest = hmac.digest();

    const offset = digest[digest.length - 1] & 0x0f;
    const binary =
      ((digest[offset] & 0x7f) << 24) |
      ((digest[offset + 1] & 0xff) << 16) |
      ((digest[offset + 2] & 0xff) << 8) |
      (digest[offset + 3] & 0xff);

    const otp = (binary % 1000000).toString().padStart(6, '0');
    return { code: otp, remaining, period: timeStep };
  } catch (err) {
    return null;
  }
}

// ==========================================
// Storage Helpers
// ==========================================
function getDefaultAccounts() {
  return [
    {
      id: crypto.randomUUID(),
      email: 'alex.designer.studio@gmail.com',
      displayName: 'Alex Studio Official',
      password: 'StR0ng#Pass!2026',
      totpSecret: 'JBSWY3DPEHPK3PXP',
      recoveryEmail: 'alex.backup.vault@proton.me',
      recoveryPhone: '+855 12 345 678',
      dob: '1996-08-15',
      gender: 'Male',
      createdAtDate: '2021-03-10',
      category: 'Work',
      status: 'Active',
      proxy: '192.168.1.105:8080:user01:pass01',
      chromeProfile: 'Profile_AlexStudio',
      appPasswords: [
        { id: 'ap-1', name: 'SMTP Mailer Bot', code: 'abcd efgh ijkl mnop' }
      ],
      backupCodes: [
        { code: '4928 1920', used: false },
        { code: '8391 0482', used: false },
        { code: '7741 9283', used: true },
        { code: '1049 3829', used: false },
        { code: '6628 4910', used: false },
        { code: '9918 2736', used: false }
      ],
      notes: 'Primary Google Workspace & YouTube creator account. Verified with Cambodia phone.',
      favorite: true,
      lastUsed: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: crypto.randomUUID(),
      email: 'marketing.cloud.kh@gmail.com',
      displayName: 'Cloud Marketing KH',
      password: 'Mkt#9988$Secure',
      totpSecret: 'GEZDGNBVGY3TQOJQ',
      recoveryEmail: 'admin.recovery@domain.com',
      recoveryPhone: '+855 98 765 432',
      dob: '1998-11-24',
      gender: 'Female',
      createdAtDate: '2023-07-19',
      category: 'Ads & Business',
      status: 'Verified',
      proxy: '45.76.182.11:3128:proxyadmin:secret99',
      chromeProfile: 'Profile_MarketingKH',
      appPasswords: [],
      backupCodes: [
        { code: '5512 9081', used: false },
        { code: '3190 4421', used: false },
        { code: '8821 3349', used: false },
        { code: '1920 7743', used: false }
      ],
      notes: 'Used for Google Ads billing & Analytics management.',
      favorite: true,
      lastUsed: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: crypto.randomUUID(),
      email: 'dev.sandbox.testing09@gmail.com',
      displayName: 'Dev Testing Sandbox',
      password: 'DevBox!2026_Login',
      totpSecret: 'MFRGGZDFMZTWQ2LK',
      recoveryEmail: 'alex.designer.studio@gmail.com',
      recoveryPhone: '+855 77 889 900',
      dob: '2000-01-01',
      gender: 'Unspecified',
      createdAtDate: '2025-01-12',
      category: 'Development',
      status: 'Warmup',
      proxy: '',
      chromeProfile: 'Profile_DevSandbox',
      appPasswords: [
        { id: 'ap-2', name: 'Firebase CLI', code: 'qwer tyui opas dfgh' }
      ],
      backupCodes: [],
      notes: 'OAuth testing and Google Cloud API key sandbox.',
      favorite: false,
      lastUsed: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];
}

function loadAccounts() {
  ensureDirectories();
  if (!fs.existsSync(ACCOUNTS_FILE)) {
    const defaults = getDefaultAccounts();
    fs.writeFileSync(ACCOUNTS_FILE, JSON.stringify(defaults, null, 2), 'utf-8');
    return defaults;
  }
  try {
    const raw = fs.readFileSync(ACCOUNTS_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}

function saveAccounts(accounts) {
  ensureDirectories();
  fs.writeFileSync(ACCOUNTS_FILE, JSON.stringify(accounts, null, 2), 'utf-8');
  return true;
}

function loadSettings() {
  ensureDirectories();
  const defaultSettings = {
    autoClearClipboardSeconds: 30,
    maskPasswordsByDefault: true,
    chromeExecutablePath: '',
    masterPinHash: null,
    categories: ['Personal', 'Work', 'Ads & Business', 'YouTube', 'Development', 'Client']
  };
  if (!fs.existsSync(SETTINGS_FILE)) {
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(defaultSettings, null, 2), 'utf-8');
    return defaultSettings;
  }
  try {
    return { ...defaultSettings, ...JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf-8')) };
  } catch (e) {
    return defaultSettings;
  }
}

function saveSettings(settings) {
  ensureDirectories();
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2), 'utf-8');
  return true;
}

// Find Chrome executable on Windows
function findChromeExecutable(customPath) {
  if (customPath && fs.existsSync(customPath)) return customPath;
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    path.join(process.env.LOCALAPPDATA || '', 'Google\\Chrome\\Application\\chrome.exe')
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return null;
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1380,
    height: 860,
    minWidth: 1080,
    minHeight: 680,
    frame: false,
    icon: path.join(__dirname, 'build', 'icon.png'),
    backgroundColor: '#090B10',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('maximize', () => {
    mainWindow.webContents.send('window:maximized', true);
  });

  mainWindow.on('unmaximize', () => {
    mainWindow.webContents.send('window:maximized', false);
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// ==========================================
// IPC Handlers
// ==========================================
ipcMain.handle('window:minimize', () => mainWindow?.minimize());
ipcMain.handle('window:maximize', () => {
  if (!mainWindow) return false;
  if (mainWindow.isMaximized()) {
    mainWindow.unmaximize();
    return false;
  } else {
    mainWindow.maximize();
    return true;
  }
});
ipcMain.handle('window:close', () => mainWindow?.close());

ipcMain.handle('accounts:getAll', () => {
  return loadAccounts();
});

ipcMain.handle('accounts:saveAll', (_event, accounts) => {
  return saveAccounts(accounts);
});

ipcMain.handle('settings:get', () => {
  return loadSettings();
});

ipcMain.handle('settings:save', (_event, settings) => {
  return saveSettings(settings);
});

ipcMain.handle('totp:generateBatch', (_event, secretsMap) => {
  const now = Date.now();
  const results = {};
  for (const [id, secret] of Object.entries(secretsMap || {})) {
    if (secret && String(secret).trim()) {
      results[id] = generateTOTP(secret, now);
    } else {
      results[id] = null;
    }
  }
  const epoch = Math.floor(now / 1000);
  const remaining = 30 - (epoch % 30);
  return { results, remaining, period: 30 };
});

ipcMain.handle('clipboard:read', () => {
  return clipboard.readText() || '';
});

ipcMain.handle('clipboard:copy', (_event, { text, autoClearSeconds }) => {
  clipboard.writeText(String(text || ''));
  if (clipboardTimer) {
    clearTimeout(clipboardTimer);
    clipboardTimer = null;
  }
  if (autoClearSeconds && autoClearSeconds > 0) {
    const copiedText = String(text || '');
    clipboardTimer = setTimeout(() => {
      if (clipboard.readText() === copiedText) {
        clipboard.clear();
      }
    }, autoClearSeconds * 1000);
  }
  return true;
});

ipcMain.handle('chrome:launchProfile', (_event, { profileName, proxy }) => {
  const settings = loadSettings();
  const chromeExe = findChromeExecutable(settings.chromeExecutablePath);
  if (!chromeExe) {
    return {
      ok: false,
      error: 'រកមិនឃើញកម្មវិធី Google Chrome នៅក្នុងម៉ាស៊ីនទេ។ សូមកំណត់ទីតាំង Chrome នៅក្នុង Settings។'
    };
  }

  ensureDirectories();
  const safeProfile = String(profileName || 'Default_Profile').replace(/[^a-zA-Z0-9_\-]/g, '_');
  const userDataDir = path.join(PROFILES_DIR, safeProfile);

  const args = [
    `--user-data-dir=${userDataDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    'https://accounts.google.com'
  ];

  if (proxy && String(proxy).trim()) {
    const parts = String(proxy).trim().split(':');
    if (parts.length >= 2) {
      args.push(`--proxy-server=${parts[0]}:${parts[1]}`);
    }
  }

  try {
    const child = spawn(chromeExe, args, { detached: true, stdio: 'ignore' });
    child.unref();
    return { ok: true, profilePath: userDataDir };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

ipcMain.handle('data:exportFile', async (_event, { dataStr, defaultName }) => {
  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
    title: 'Export Gmail Vault Data',
    defaultPath: path.join(app.getPath('desktop'), defaultName || 'gvault-backup.json'),
    filters: [
      { name: 'JSON / CSV / Text', extensions: ['json', 'csv', 'txt'] }
    ]
  });
  if (canceled || !filePath) return { ok: false };
  fs.writeFileSync(filePath, dataStr, 'utf-8');
  return { ok: true, filePath };
});

ipcMain.handle('data:openDataFolder', () => {
  ensureDirectories();
  shell.openPath(DATA_DIR);
  return { ok: true, path: DATA_DIR };
});

ipcMain.handle('shell:openExternal', (_event, url) => {
  if (typeof url === 'string' && /^https:\/\/t\.me\//i.test(url)) {
    shell.openExternal(url);
    return { ok: true };
  }
  return { ok: false };
});

// ==========================================
// GitHub Auto-Updater (electron-updater)
// ==========================================
autoUpdater.autoDownload = false;
autoUpdater.autoInstallOnAppQuit = true;
// Enable Differential (Delta) Updates using .blockmap so users only download changed parts
autoUpdater.disableDifferentialDownload = false;

function sendUpdaterStatus(payload) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('updater:status', payload);
  }
}

autoUpdater.on('checking-for-update', () => {
  sendUpdaterStatus({ status: 'checking' });
});

autoUpdater.on('update-available', (info) => {
  let notes = '';
  if (typeof info.releaseNotes === 'string') {
    notes = info.releaseNotes;
  } else if (Array.isArray(info.releaseNotes)) {
    notes = info.releaseNotes.map((n) => n.note || '').join('\n');
  }
  sendUpdaterStatus({
    status: 'available',
    version: info.version,
    releaseDate: info.releaseDate || '',
    releaseNotes: notes
  });
});

autoUpdater.on('update-not-available', (info) => {
  sendUpdaterStatus({
    status: 'not-available',
    version: info?.version || app.getVersion()
  });
});

autoUpdater.on('download-progress', (progress) => {
  sendUpdaterStatus({
    status: 'downloading',
    percent: Math.round(progress.percent || 0),
    bytesPerSecond: progress.bytesPerSecond || 0,
    transferred: progress.transferred || 0,
    total: progress.total || 0
  });
});

autoUpdater.on('update-downloaded', (info) => {
  sendUpdaterStatus({
    status: 'downloaded',
    version: info.version
  });
});

autoUpdater.on('error', (err) => {
  sendUpdaterStatus({
    status: 'error',
    message: err ? (err.message || String(err)) : 'Unknown update error'
  });
});

ipcMain.handle('updater:getInfo', () => {
  return {
    version: app.getVersion(),
    isPackaged: app.isPackaged
  };
});

ipcMain.handle('updater:check', async () => {
  if (!app.isPackaged) {
    sendUpdaterStatus({
      status: 'dev-mode',
      version: app.getVersion(),
      message: 'Auto-Update ដំណើរការលើកម្មវិធីដែលបាន Build ជា (.exe) ប៉ុណ្ណោះ។ សូម Build ដោយប្រើ npm run release ដើម្បីបង្ហោះឡើង GitHub Releases។'
    });
    return { ok: false, devMode: true };
  }
  try {
    await autoUpdater.checkForUpdates();
    return { ok: true };
  } catch (err) {
    sendUpdaterStatus({
      status: 'error',
      message: err?.message || 'មិនអាចភ្ជាប់ទៅ GitHub Releases បានទេ'
    });
    return { ok: false, error: err?.message };
  }
});

ipcMain.handle('updater:download', async () => {
  try {
    await autoUpdater.downloadUpdate();
    return { ok: true };
  } catch (err) {
    sendUpdaterStatus({
      status: 'error',
      message: err?.message || 'ការទាញយកការអាប់ដេតមានបញ្ហា'
    });
    return { ok: false, error: err?.message };
  }
});

ipcMain.handle('updater:install', () => {
  autoUpdater.quitAndInstall(false, true);
  return { ok: true };
});

// Auto-check for updates silently 3 seconds after launch and every 15 minutes when installed
app.whenReady().then(() => {
  if (app.isPackaged) {
    setTimeout(() => {
      autoUpdater.checkForUpdates().catch(() => {});
    }, 3000);

    setInterval(() => {
      autoUpdater.checkForUpdates().catch(() => {});
    }, 15 * 60 * 1000);
  }
});
