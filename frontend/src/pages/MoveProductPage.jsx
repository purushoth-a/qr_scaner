import { useState } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import QRScanner from '../components/QRScanner';
import { MoveRight, CheckCircle, RotateCcw, WarehouseIcon, Package } from 'lucide-react';

const steps = ['Scan Rack QR', 'Scan Product QR', 'Confirm Move'];

export default function MoveProductPage() {
  const [step, setStep] = useState(0);
  const [rackId, setRackId] = useState(null);
  const [productId, setProductId] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleRackScan = (data) => {
    const id = typeof data === 'object' ? data.rack_id : data;
    if (!id) { toast.error('Invalid rack QR code'); return; }
    setRackId(id);
    toast.success(`Rack scanned: ${id}`);
    setTimeout(() => setStep(1), 800);
  };

  const handleProductScan = (data) => {
    const id = typeof data === 'object' ? data.product_id : data;
    if (!id) { toast.error('Invalid product QR code'); return; }
    setProductId(id);
    toast.success(`Product scanned: ${id}`);
    setTimeout(() => setStep(2), 800);
  };

  const handleMove = async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/inventory/move', { product_id: productId, rack_id: rackId });
      setResult(data);
      toast.success(data.message);
      setStep(3);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Move failed');
    } finally { setLoading(false); }
  };

  const reset = () => { setStep(0); setRackId(null); setProductId(null); setResult(null); };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
          <MoveRight size={20} className="text-amber-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Move Product</h1>
          <p className="text-slate-500 text-sm">Scan rack then product to assign location</p>
        </div>
      </div>

      {/* Stepper */}
      <div className="flex items-center gap-2">
        {steps.map((s, i) => (
          <div key={i} className="flex items-center gap-2 flex-1">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-colors ${
              i < step ? 'bg-green-500 text-white' : i === step ? 'bg-amber-500 text-white' : 'bg-slate-200 text-slate-400'
            }`}>{i < step ? '✓' : i + 1}</div>
            <span className={`text-xs hidden sm:block ${i === step ? 'text-amber-600 font-medium' : 'text-slate-400'}`}>{s}</span>
            {i < steps.length - 1 && <div className={`h-0.5 flex-1 ml-1 ${i < step ? 'bg-green-300' : 'bg-slate-200'}`} />}
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        {step === 0 && (
          <div>
            <div className="flex items-center gap-2 mb-4 text-amber-600 font-semibold">
              <WarehouseIcon size={18} /> Step 1: Scan Rack QR Code
            </div>
            <QRScanner label="Point camera at rack QR code" onScan={handleRackScan} />
            <p className="text-xs text-slate-400 mt-3 text-center">Scan the QR code on the rack where you want to place the product</p>
          </div>
        )}
        {step === 1 && (
          <div>
            <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 mb-4 flex items-center gap-2 text-sm text-amber-700">
              <WarehouseIcon size={16} /> Rack: <strong>{rackId}</strong>
            </div>
            <div className="flex items-center gap-2 mb-4 text-blue-600 font-semibold">
              <Package size={18} /> Step 2: Scan Product QR Code
            </div>
            <QRScanner label="Point camera at product QR code" onScan={handleProductScan} />
          </div>
        )}
        {step === 2 && (
          <div className="space-y-4">
            <h3 className="font-semibold text-slate-800">Confirm Move</h3>
            <div className="space-y-3">
              <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-3">
                <WarehouseIcon size={20} className="text-amber-500" />
                <div><p className="text-xs text-slate-500">Destination Rack</p><p className="font-bold text-slate-800">{rackId}</p></div>
              </div>
              <div className="flex justify-center"><MoveRight size={20} className="text-slate-300" /></div>
              <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-3">
                <Package size={20} className="text-blue-500" />
                <div><p className="text-xs text-slate-500">Product</p><p className="font-bold text-slate-800">{productId}</p></div>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setStep(0)} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-xl text-sm font-medium">
                Start Over
              </button>
              <button onClick={handleMove} disabled={loading}
                className="flex-1 bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-white py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2">
                {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <MoveRight size={16} />}
                Confirm Move
              </button>
            </div>
          </div>
        )}
        {step === 3 && result && (
          <div className="text-center space-y-4 py-4">
            <CheckCircle size={56} className="text-green-500 mx-auto" />
            <h3 className="text-xl font-bold text-slate-800">Move Successful!</h3>
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-sm text-green-800">
              <p className="font-semibold">"{result.message}"</p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-slate-50 rounded-xl p-3"><p className="text-slate-500 text-xs">Product</p><p className="font-bold">{result.product_name}</p><p className="font-mono text-xs text-blue-600">{result.product_id}</p></div>
              <div className="bg-slate-50 rounded-xl p-3"><p className="text-slate-500 text-xs">Rack</p><p className="font-bold">{result.rack_name}</p><p className="font-mono text-xs text-amber-600">{result.rack_id}</p></div>
            </div>
            <button onClick={reset} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-medium flex items-center justify-center gap-2">
              <RotateCcw size={16} /> Move Another Product
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

