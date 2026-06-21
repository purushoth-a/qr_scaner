import { useEffect, useState } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { WarehouseIcon, Plus, Download, QrCode } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RacksPage() {
  const { user } = useAuth();
  const [racks, setRacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ rack_id: '', rack_name: '', location: '', capacity: 100 });
  const [submitting, setSubmitting] = useState(false);
  const [qrModal, setQrModal] = useState(null);

  const fetchRacks = () => {
    api.get('/racks').then(r => { setRacks(r.data.racks || []); setLoading(false); });
  };

  useEffect(() => { fetchRacks(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/racks', form);
      toast.success('Rack created!');
      setQrModal({ qr_code: data.qr_code, rack_id: data.rack.rack_id, rack_name: data.rack.rack_name });
      setForm({ rack_id: '', rack_name: '', location: '', capacity: 100 });
      setShowForm(false);
      fetchRacks();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create rack');
    } finally { setSubmitting(false); }
  };

  const viewQR = async (rack_id) => {
    try {
      const { data } = await api.get(`/racks/${rack_id}/qr`);
      setQrModal(data);
    } catch { toast.error('Failed to get QR'); }
  };

  const downloadQR = (qr_code, rack_id) => {
    const a = document.createElement('a'); a.href = qr_code; a.download = `Rack_QR_${rack_id}.png`; a.click();
  };

  const inp = "w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
            <WarehouseIcon size={20} className="text-purple-600" />
          </div>
          <div><h1 className="text-2xl font-bold text-slate-800">Racks</h1><p className="text-slate-500 text-sm">Manage warehouse rack locations</p></div>
        </div>
        {user?.role === 'admin' && (
          <button onClick={() => setShowForm(!showForm)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2">
            <Plus size={16} /> Add Rack
          </button>
        )}
      </div>

      {showForm && user?.role === 'admin' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h2 className="font-semibold text-slate-800 mb-4">Add New Rack</h2>
          <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-4">
            <div><label className="block text-xs font-medium text-slate-600 mb-1">Rack ID *</label><input className={inp} value={form.rack_id} onChange={e => setForm(f => ({ ...f, rack_id: e.target.value }))} placeholder="RACK-D1" required /></div>
            <div><label className="block text-xs font-medium text-slate-600 mb-1">Rack Name *</label><input className={inp} value={form.rack_name} onChange={e => setForm(f => ({ ...f, rack_name: e.target.value }))} placeholder="Rack D1" required /></div>
            <div><label className="block text-xs font-medium text-slate-600 mb-1">Location</label><input className={inp} value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} placeholder="Zone D - Row 1" /></div>
            <div><label className="block text-xs font-medium text-slate-600 mb-1">Capacity</label><input type="number" className={inp} value={form.capacity} onChange={e => setForm(f => ({ ...f, capacity: e.target.value }))} /></div>
            <div className="sm:col-span-2 flex gap-3">
              <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 rounded-xl text-sm">Cancel</button>
              <button type="submit" disabled={submitting} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl text-sm font-medium">{submitting ? 'Creating...' : 'Create Rack'}</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? <div className="col-span-3 text-center py-10 text-slate-400">Loading racks...</div>
          : racks.map(rack => (
            <div key={rack.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 hover:shadow-md transition-all">
              <div className="flex items-start justify-between mb-3">
                <div><p className="font-bold text-slate-800">{rack.rack_name}</p><p className="font-mono text-xs text-purple-600">{rack.rack_id}</p></div>
                <button onClick={() => viewQR(rack.rack_id)} className="p-1.5 bg-purple-50 hover:bg-purple-100 rounded-lg text-purple-600 transition-colors"><QrCode size={16} /></button>
              </div>
              <p className="text-sm text-slate-400 mb-3">{rack.location || '—'}</p>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Capacity: {rack.capacity}</span>
                <span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">{rack.product_count || 0} products</span>
              </div>
            </div>
          ))}
      </div>

      {/* QR Modal */}
      {qrModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setQrModal(null)}>
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full" onClick={e => e.stopPropagation()}>
            <h3 className="font-bold text-slate-800 mb-1">{qrModal.rack_name || qrModal.rack_id}</h3>
            <p className="font-mono text-xs text-purple-600 mb-4">{qrModal.rack_id}</p>
            <img src={qrModal.qr_code} alt="Rack QR" className="w-48 h-48 mx-auto rounded-xl border-4 border-slate-100 shadow" />
            <div className="flex gap-3 mt-4">
              <button onClick={() => setQrModal(null)} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 rounded-xl text-sm">Close</button>
              <button onClick={() => downloadQR(qrModal.qr_code, qrModal.rack_id)}
                className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-2.5 rounded-xl text-sm flex items-center justify-center gap-2">
                <Download size={15} /> Download
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

