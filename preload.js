const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('gvaultAPI', {
  minimizeWindow: () => ipcRenderer.invoke('window:minimize'),
  maximizeWindow: () => ipcRenderer.invoke('window:maximize'),
  closeWindow: () => ipcRenderer.invoke('window:close'),
  onMaximizedChange: (cb) => ipcRenderer.on('window:maximized', (_e, isMax) => cb(isMax)),

  getAccounts: () => ipcRenderer.invoke('accounts:getAll'),
  saveAccounts: (accounts) => ipcRenderer.invoke('accounts:saveAll', accounts),

  getSettings: () => ipcRenderer.invoke('settings:get'),
  saveSettings: (settings) => ipcRenderer.invoke('settings:save', settings),

  generateBatchTOTP: (secretsMap) => ipcRenderer.invoke('totp:generateBatch', secretsMap),
  readClipboard: () => ipcRenderer.invoke('clipboard:read'),
  copyToClipboard: (text, autoClearSeconds) =>
    ipcRenderer.invoke('clipboard:copy', { text, autoClearSeconds }),

  launchChromeProfile: (profileName, proxy) =>
    ipcRenderer.invoke('chrome:launchProfile', { profileName, proxy }),

  exportFile: (dataStr, defaultName) =>
    ipcRenderer.invoke('data:exportFile', { dataStr, defaultName }),
  openDataFolder: () => ipcRenderer.invoke('data:openDataFolder'),
  openExternalUrl: (url) => ipcRenderer.invoke('shell:openExternal', url),

  getUpdaterInfo: () => ipcRenderer.invoke('updater:getInfo'),
  checkForUpdates: () => ipcRenderer.invoke('updater:check'),
  downloadUpdate: () => ipcRenderer.invoke('updater:download'),
  installUpdate: () => ipcRenderer.invoke('updater:install'),
  onUpdaterStatus: (cb) => ipcRenderer.on('updater:status', (_e, data) => cb(data))
});
