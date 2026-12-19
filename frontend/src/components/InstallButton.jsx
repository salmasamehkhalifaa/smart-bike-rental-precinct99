import { useEffect, useState } from 'react';
import './InstallButton.css';

const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

// Safari on iPhone and iPad has no install prompt, so we show the steps instead.
const isIos = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1);

function InstallButton() {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [hidden, setHidden] = useState(isStandalone);

  useEffect(() => {
    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const handleAppInstalled = () => setHidden(true);

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  async function handleInstallClick() {
    try {
      await installPrompt.prompt();
      await installPrompt.userChoice;
    } finally {
      // The browser allows each prompt to be used only once.
      setInstallPrompt(null);
    }
  }

  if (hidden || (!installPrompt && !isIos())) return null;

  return (
    <div className="install-bar">
      {installPrompt ? (
        <button className="install-button" type="button" onClick={handleInstallClick}>
          Install app
        </button>
      ) : (
        <span>To install: tap Share, then Add to Home Screen.</span>
      )}
      <button className="install-close" type="button" onClick={() => setHidden(true)}>
        Not now
      </button>
    </div>
  );
}

export default InstallButton;
