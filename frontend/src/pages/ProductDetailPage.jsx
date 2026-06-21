import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import { Package, ArrowLeft, Download, MapPin, Building, Calendar, MoveRight, Truck } from 'lucide-react';

const STATUS_COLORS = {
  IN_STOCK: 'bg-green-100 text-green-700',
  MOVED: 'bg-amber-100 text-amber-700',
  DISPATCHED: 'bg-red-100 text-red-700',
};

export default function ProductDetailPage() {
  const { productId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/products/${productId}`).then(r => { setData(r.data); setLoading(false); });
  }, [productId]);

  const downloadQR = () => {
    if (!data?.product?.qr_code) return;
    const a = document.createElement('a');
    a.href = data.product.qr_code;
    a.download = `QR_${productId}.png`;
    a.click();
  };

  if (loading) return <div className="text-center py-20 text-slate-400">Loading product details...</div>;
  if (!data) return <div className="text-center py-20 text-slate-400">Product not found</div>;

  const { product, movements, dispatches } = data;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/inventory" className="p-2 hover:bg-slate-100 rounded-xl transition-colors"><ArrowLeft size={20} className="text-slate-600" /></Link>
        <div><h1 className="text-2xl font-bold text-slate-800">{product.product_name}</h1><p className="font-mono text-sm text-blue-600">{product.product_id}</p></div>
        <span className={`ml-auto px-3 py-1 rounded-full text-sm font-semibold ${STATUS_COLORS[product.status]}`}>{product.status?.replace('_', ' ')}</span>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Info */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <h2 className="font-semibold text-slate-800 mb-4">Product Details</h2>
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <div className="flex gap-2.5"><Building size={16} className="text-slate-400 mt-0.5 flex-shrink-0" /><div><p className="text-xs text-slate-400">Company</p><p className="font-medium text-slate-700">{product.company_name}</p></div></div>
              <div className="flex gap-2.5"><MapPin size={16} className="text-slate-400 mt-0.5 flex-shrink-0" /><div><p className="text-xs text-slate-400">Company Location</p><p className="font-medium text-slate-700">{product.company_location || '—'}</p></div></div>
              <div className="flex gap-2.5"><Calendar size={16} className="text-slate-400 mt-0.5 flex-shrink-0" /><div><p className="text-xs text-slate-400">Date of Manufacture</p><p className="font-medium text-slate-700">{product.date_of_manufacture || '—'}</p></div></div>
              <div className="flex gap-2.5"><MapPin size={16} className="text-slate-400 mt-0.5 flex-shrink-0" /><div><p className="text-xs text-slate-400">Manufacturing Place</p><p className="font-medium text-slate-700">{product.manufacturing_place || '—'}</p></div></div>
              {product.manufacturer_details && <div className="sm:col-span-2 flex gap-2.5"><Package size={16} className="text-slate-400 mt-0.5 flex-shrink-0" /><div><p className="text-xs text-slate-400">Manufacturer Details</p><p className="font-medium text-slate-700">{product.manufacturer_details}</p></div></div>}
              {product.current_rack && <div className="sm:col-span-2 flex gap-2.5 p-3 bg-amber-50 rounded-xl border border-amber-200"><MapPin size={16} className="text-amber-500 mt-0.5 flex-shrink-0" /><div><p className="text-xs text-amber-600">Current Location</p><p className="font-bold text-amber-800 font-mono">{product.current_rack}</p></div></div>}
            </div>
          </div>

          {/* Movement History */}
          {movements?.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2"><MoveRight size={16} className="text-amber-500" /><span className="font-semibold text-slate-800">Movement History</span></div>
              <div className="divide-y divide-slate-50">
                {movements.map((m, i) => (
                  <div key={i} className="px-6 py-3 flex justify-between items-center text-sm">
                    <span className="font-mono text-amber-600">{m.rack_id}</span>
                    <span className="text-slate-400 text-xs">{m.moved_by || '—'} · {new Date(m.moved_at).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Dispatch Logs */}
          {dispatches?.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2"><Truck size={16} className="text-red-500" /><span className="font-semibold text-slate-800">Dispatch Logs</span></div>
              <div className="divide-y divide-slate-50">
                {dispatches.map((d, i) => (
                  <div key={i} className="px-6 py-3 flex justify-between items-center text-sm">
                    <div><span className="font-bold text-red-600">{d.vehicle_number}</span><span className="text-slate-400 ml-2">from {d.rack_id}</span></div>
                    <span className="text-slate-400 text-xs">{new Date(d.dispatched_at).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* QR Code */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 text-center space-y-4 h-fit">
          <h2 className="font-semibold text-slate-800">QR Code</h2>
          {product.qr_code ? (
            <>
              <img src={product.qr_code} alt="QR Code" className="w-40 h-40 mx-auto rounded-xl border-4 border-slate-100 shadow" />
              <button onClick={downloadQR} className="w-full bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2">
                <Download size={16} /> Download QR
              </button>
            </>
          ) : <p className="text-slate-400 text-sm">No QR code</p>}
          <p className="text-xs text-slate-400">Created: {product.created_at ? new Date(product.created_at).toLocaleDateString() : '—'}</p>
        </div>
      </div>
    </div>
  );
}

