import { useEffect, useEffectEvent, useState } from 'react';

// QrScanner: opens the back camera and calls onScan(text) once with the first QR code.
// The camera is always released when the component disappears.
function QrScanner({ onScan }) {
  const [error, setError] = useState('');
  const handleScan = useEffectEvent(onScan);

  useEffect(() => {
    let cancelled = false;
    let done = false;
    let scanner;

    async function start() {
      try {
        // Loaded only when the rider scans, so the other pages stay small.
        const { Html5Qrcode, Html5QrcodeSupportedFormats } = await import('html5-qrcode');
        if (cancelled) return;

        scanner = new Html5Qrcode('qr-reader', {
          formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
          verbose: false,
        });

        await scanner.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 220, height: 220 } },
          (text) => {
            if (done || cancelled) return;
            done = true;
            handleScan(text.trim());
          },
          () => {} // called for every frame without a QR code
        );
      } catch {
        if (!cancelled) {
          setError('The camera could not be opened. Allow camera access, or type the code below.');
        }
      }
    }

    const started = start();

    return () => {
      cancelled = true;
      // Wait for the camera to open before stopping it.
      started.then(async () => {
        if (scanner?.isScanning) await scanner.stop();
      }).catch(() => {});
    };
  }, []);

  if (error) return <p className="ride-error" role="alert">{error}</p>;

  return <div id="qr-reader" className="qr-reader" />;
}

export default QrScanner;
