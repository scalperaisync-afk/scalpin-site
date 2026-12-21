'use strict';

if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  navigator.serviceWorker.register('/sw.js').catch(error => {
    console.error('PWA service worker registration failed:', error);
  });
}

let installPrompt = null;
const installButtons = document.querySelectorAll('[data-install-app]');

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
});

window.addEventListener('appinstalled', () => {
  installPrompt = null;
});

for (const button of installButtons) {
  button.addEventListener('click', async () => {
    if (installPrompt) {
      try {
        await installPrompt.prompt();
        await installPrompt.userChoice;
      } catch (error) {
        console.error('PWA install prompt failed:', error);
      } finally {
        installPrompt = null;
      }
      return;
    }

    if (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true) {
      alert('Scalpin AI is already installed on this device.');
      return;
    }

    const isAppleMobile = /iPhone|iPad|iPod/i.test(navigator.userAgent)
      || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (isAppleMobile) {
      alert('To install Scalpin AI, open this page in Safari, tap Share, then choose Add to Home Screen.');
      return;
    }

    alert('To install Scalpin AI, open your browser menu and choose Install app or Add to Home screen. In Chrome or Edge on desktop, you can also use the install icon in the address bar.');
  });
}
