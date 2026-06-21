import { useState } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import QRScanner from '../components/QRScanner';
import { Truck, CheckCircle, RotateCcw, Package, WarehouseIcon, Car } from 'lucide-react';

const steps = ['Scan Product QR', 'Scan Rack QR', 'Enter Vehicle', 'Confirm'];

export default function DispatchProductPage() {
  const [step, setStep] = useState(0);
  const [productId, setProductId] = useState(null);
  const [rackId, setRackId] = useState(null);
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleProductScan = (data) => {
    const id = typeof data === 'object' ? data.product_id : data;
    if (!id) { toast.error('Invalid product QR'); return; }
    setProductId(id); toast.success(`Product: ${id}`);
    setTimeout(() => setStep(1), 800);
  };

  const handleRackScan = (data) => {
    const id = typeof data === 'object' ? data.rack_id : data;
    if (!id) { toast.error('Invalid rack QR'); return; }
    setRackId(id); toast.success(`Rack: ${id}`);
    setTimeout(() => setStep(2), 800);
  };

  const handleDispatch = async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/dispatch', { product_id: productId, rack_id: rackId, vehicle_number: vehicleNumber });
      setResult(data); toast.success(data.message); setStep(4);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Dispatch failed');
    } finally { setLoading(false); }
  };

  const reset = () => { setStep(0); setProductId(null); setRackId(null); setVehicleNumber(''); setResult(null); };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
          <Truck size={20} className="text-red-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Dispatch Product</h1>
          <p className="text-slate-500 text-sm">Scan product, rack, and enter vehicle number</p>
        </div>
      </div>

      {/* Stepper */}
      <div className="flex items-center gap-1">
        {steps.map((s, i) => (
          <div key={i} className="flex items-center gap-1 flex-1">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
              i < step ? 'bg-green-500 text-white' : i === step ? 'bg-red-500 text-white' : 'bg-slate-200 text-slate-400'
            }`}>{i < step ? '✓' : i + 1}</div>
            <span className={`text-xs hidden sm:block ${i === step ? 'text-red-600 font-medium' : 'text-slate-400'}`}>{s}</span>
            {i < steps.length - 1 && <div className={`h-0.5 flex-1 mx-1 ${i < step ? 'bg-green-300' : 'bg-slate-200'}`} />}
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        {step === 0 && (
          <div>
            <div className="flex items-center gap-2 mb-4 text-blue-600 font-semibold"><Package size={18} /> Step 1: Scan Product QR</div>
            <QRScanner label="Point camera at product QR code" onScan={handleProductScan} />
          </div>
        )}
        {step === 1 && (
          <div>
            <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-2.5 mb-4 text-sm text-blue-700 flex items-center gap-2">
              <Package size={16} /> Product: <strong>{productId}</strong>
            </div>
            <div className="flex items-center gap-2 mb-4 text-amber-600 font-semibold"><WarehouseIcon size={18} /> Step 2: Scan Rack QR</div>
            <QRScanner label="Point camera at rack QR code" onScan={handleRackScan} />
          </div>
        )}
        {step === 2 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4 text-green-600 font-semibold"><Car size={18} /> Step 3: Enter Vehicle Number</div>
            <div className="space-y-2">
              <div className="flex gap-2 text-sm">
                <span className="bg-blue-50 border border-blue-200 text-blue-700 px-3 py-1.5 rounded-lg flex items-center gap-1"><Package size={14} />{productId}</span>
                <span className="bg-amber-50 border border-amber-200 text-amber-700 px-3 py-1.5 rounded-lg flex items-center gap-1"><WarehouseIcon size={14} />{rackId}</span>
              </div>
              <input type="text" value={vehicleNumber}
                onChange={e => setVehicleNumber(e.target.value)}
                placeholder="e.g. TN-01-AB-1234"
                className="w-full px-4 py-3 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 uppercase"
              />
            </div>
            <button onClick={() => { if (!vehicleNumber.trim()) { toast.error('Enter vehicle number'); return; } setStep(3); }}
              className="w-full bg-red-500 hover:bg-red-600 text-white py-3 rounded-xl font-medium flex items-center justify-center gap-2">
              <Truck size={16} /> Continue to Confirm
            </button>
          </div>
        )}
        {step === 3 && (
          <div className="space-y-4">
            <h3 className="font-semibold text-slate-800">Confirm Dispatch</h3>
            <div className="space-y-2.5">
              <div className="bg-slate-50 rounded-xl p-3.5 flex gap-3 items-center"><Package size={18} className="text-blue-500" /><div><p className="text-xs text-slate-400">Product</p><p className="font-bold text-sm">{productId}</p></div></div>
              <div className="bg-slate-50 rounded-xl p-3.5 flex gap-3 items-center"><WarehouseIcon size={18} className="text-amber-500" /><div><p className="text-xs text-slate-400">From Rack</p><p className="font-bold text-sm">{rackId}</p></div></div>
              <div className="bg-slate-50 rounded-xl p-3.5 flex gap-3 items-center"><Car size={18} className="text-red-500" /><div><p className="text-xs text-slate-400">Vehicle</p><p className="font-bold text-sm">{vehicleNumber}</p></div></div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(0)} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-xl text-sm font-medium">Start Over</button>
              <button onClick={handleDispatch} disabled={loading}
                className="flex-1 bg-red-500 hover:bg-red-600 disabled:opacity-60 text-white py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2">
                {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Truck size={16} />}
                Dispatch Now
              </button>
            </div>
          </div>
        )}
        {step === 4 && result && (
          <div className="text-center space-y-4 py-4">
            <CheckCircle size={56} className="text-green-500 mx-auto" />
            <h3 className="text-xl font-bold text-slate-800">Dispatched!</h3>
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-sm text-green-800 font-medium">"{result.message}"</div>
            <div className="grid grid-cols-3 gap-2 text-sm">
              <div className="bg-slate-50 rounded-xl p-3"><p className="text-xs text-slate-400">Product</p><p className="font-bold text-xs">{result.product_id}</p></div>
              <div className="bg-slate-50 rounded-xl p-3"><p className="text-xs text-slate-400">Rack</p><p className="font-bold text-xs">{result.rack_id}</p></div>
              <div className="bg-slate-50 rounded-xl p-3"><p className="text-xs text-slate-400">Vehicle</p><p className="font-bold text-xs">{result.vehicle_number}</p></div>
            </div>
            <button onClick={reset} className="w-full bg-red-500 hover:bg-red-600 text-white py-3 rounded-xl font-medium flex items-center justify-center gap-2">
              <RotateCcw size={16} /> Dispatch Another
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

