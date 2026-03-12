// Background service worker
chrome.runtime.onInstalled.addListener((details) => {
  console.log('ClipVault extension installed');

  if (details.reason === 'install') {
    // First install: open options page so the user can configure ClipVault
    chrome.tabs.create({ url: chrome.runtime.getURL('options.html') });
  }
});
