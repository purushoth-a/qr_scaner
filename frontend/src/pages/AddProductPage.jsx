import { useState } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { PackagePlus, Download, QrCode, RefreshCw } from 'lucide-react';

const initialForm = {
  product_id: '', product_name: '', manufacturer_details: '',
  company_name: '', company_location: '', date_of_manufacture: '', manufacturing_place: ''
};

function Field({ label, required, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1.5">
        {label}{required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {children}
    </div>
  );
}

const inp = "w-full px-4 py-2.5 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm";

export default function AddProductPage() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/products', form);
      setResult(data.product);
      toast.success('Product created successfully!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create product');
    } finally { setLoading(false); }
  };

  const downloadQR = () => {
    if (!result?.qr_code) return;
    const a = document.createElement('a');
    a.href = result.qr_code;
    a.download = `QR_${result.product_id}.png`;
    a.click();
  };

  const reset = () => { setForm(initialForm); setResult(null); };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
          <PackagePlus size={20} className="text-blue-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Add Product</h1>
          <p className="text-slate-500 text-sm">Register a new product and generate QR code</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Form */}
        <div className="lg:col-span-3 bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Field label="Product ID" required>
                <input className={inp} value={form.product_id} onChange={set('product_id')} placeholder="e.g. PRD-001" required />
              </Field>
              <Field label="Product Name" required>
                <input className={inp} value={form.product_name} onChange={set('product_name')} placeholder="Product name" required />
              </Field>
            </div>
            <Field label="Company Name" required>
              <input className={inp} value={form.company_name} onChange={set('company_name')} placeholder="Manufacturing company" required />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Company Location">
                <input className={inp} value={form.company_location} onChange={set('company_location')} placeholder="City, Country" />
              </Field>
              <Field label="Manufacturing Place">
                <input className={inp} value={form.manufacturing_place} onChange={set('manufacturing_place')} placeholder="Plant location" />
              </Field>
            </div>
            <Field label="Manufacturer Details">
              <textarea className={inp + ' resize-none'} rows={2} value={form.manufacturer_details} onChange={set('manufacturer_details')} placeholder="Additional manufacturer info..." />
            </Field>
            <Field label="Date of Manufacture">
              <input type="date" className={inp} value={form.date_of_manufacture} onChange={set('date_of_manufacture')} />
            </Field>
            <button type="submit" disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2 mt-2">
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <PackagePlus size={18} />}
              {loading ? 'Creating...' : 'Create Product & Generate QR'}
            </button>
          </form>
        </div>

        {/* QR Preview */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col items-center justify-center">
          {result ? (
            <div className="text-center space-y-4 w-full">
              <div className="flex items-center justify-center gap-2 text-green-600 font-semibold">
                <QrCode size={20} /> QR Code Generated
              </div>
              <img src={result.qr_code} alt="QR Code" className="w-48 h-48 mx-auto rounded-xl border-4 border-slate-100 shadow" />
              <div className="text-sm text-slate-600 space-y-1">
                <p className="font-bold text-slate-800">{result.product_name}</p>
                <p className="font-mono text-blue-600">{result.product_id}</p>
                <p className="text-slate-400">{result.company_name}</p>
              </div>
              <div className="flex gap-2 w-full">
                <button onClick={downloadQR}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2">
                  <Download size={16} /> Download QR
                </button>
                <button onClick={reset}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2">
                  <RefreshCw size={16} /> New Product
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center text-slate-400 space-y-3">
              <QrCode size={64} className="mx-auto opacity-20" />
              <p className="text-sm">QR code will appear here after creating a product</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

