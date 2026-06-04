const { contextBridge, shell } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  openExternal: (url) => {
    try {
      const u = new URL(url)
      if (u.protocol !== 'https:' && u.protocol !== 'http:') return
      shell.openExternal(u.toString())
    } catch { /* invalid URL — do nothing */ }
  },
})
