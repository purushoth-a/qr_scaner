import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, CameraOff, RefreshCw } from 'lucide-react';

let scannerIdCounter = 0;

export default function QRScanner({ onScan, label = 'Scan QR Code', active = true }) {
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState(null);
  const [scannedValue, setScannedValue] = useState(null);
  const scannerRef = useRef(null);
  const idRef = useRef(`qr-reader-${++scannerIdCounter}`);

  const startScanner = async () => {
    setError(null);
    setScannedValue(null);
    try {
      const devices = await Html5Qrcode.getCameras();
      if (!devices || devices.length === 0) throw new Error('No camera found');
      const html5QrCode = new Html5Qrcode(idRef.current);
      scannerRef.current = html5QrCode;
      const camId = devices.find(d => d.label?.toLowerCase().includes('back'))?.id || devices[0].id;
      await html5QrCode.start(
        camId,
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText) => {
          let parsed = decodedText;
          try { parsed = JSON.parse(decodedText); } catch {}
          setScannedValue(typeof parsed === 'object' ? (parsed.product_id || parsed.rack_id || decodedText) : decodedText);
          onScan(parsed);
          stopScanner();
        },
        () => {}
      );
      setScanning(true);
    } catch (err) {
      setError(err.message || 'Camera access denied');
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      try { await scannerRef.current.stop(); } catch {}
      try { scannerRef.current.clear(); } catch {}
      scannerRef.current = null;
    }
    setScanning(false);
  };

  useEffect(() => {
    return () => { stopScanner(); };
  }, []);

  const reset = () => { setScannedValue(null); setError(null); };

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-slate-700">{label}</p>

      {/* Scanner viewport */}
      <div className="relative bg-slate-900 rounded-2xl overflow-hidden" style={{ minHeight: 280 }}>
        <div id={idRef.current} className="w-full" />
        {!scanning && !scannedValue && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white">
            <Camera size={40} className="opacity-40" />
            <p className="text-sm text-slate-400">Camera not active</p>
          </div>
        )}
        {scanning && (
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute inset-0 border-4 border-transparent" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-52 h-52 border-2 border-blue-400 rounded-lg">
              <div className="absolute top-0 left-0 w-5 h-5 border-t-4 border-l-4 border-blue-400 rounded-tl" />
              <div className="absolute top-0 right-0 w-5 h-5 border-t-4 border-r-4 border-blue-400 rounded-tr" />
              <div className="absolute bottom-0 left-0 w-5 h-5 border-b-4 border-l-4 border-blue-400 rounded-bl" />
              <div className="absolute bottom-0 right-0 w-5 h-5 border-b-4 border-r-4 border-blue-400 rounded-br" />
            </div>
          </div>
        )}
      </div>

      {/* Success */}
      {scannedValue && (
        <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3 flex items-center justify-between">
          <div>
            <p className="text-xs text-green-600 font-medium">Scanned Successfully</p>
            <p className="text-sm font-bold text-green-800 font-mono">{scannedValue}</p>
          </div>
          <button onClick={reset} className="text-green-600 hover:text-green-800">
            <RefreshCw size={16} />
          </button>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* Controls */}
      <div className="flex gap-2">
        {!scanning ? (
          <button onClick={startScanner}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all">
            <Camera size={16} /> Start Camera
          </button>
        ) : (
          <button onClick={stopScanner}
            className="flex-1 bg-slate-600 hover:bg-slate-700 text-white py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all">
            <CameraOff size={16} /> Stop Camera
          </button>
        )}
      </div>
    </div>
  );
}

