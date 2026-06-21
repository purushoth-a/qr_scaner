import { useEffect, useState } from 'react';
import api from '../utils/api';
import { History, MoveRight, Truck } from 'lucide-react';

export default function HistoryPage() {
  const [tab, setTab] = useState('movements');
  const [movements, setMovements] = useState([]);
  const [dispatches, setDispatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get('/inventory/movements?limit=100'),
      api.get('/dispatch?limit=100'),
    ]).then(([m, d]) => {
      setMovements(m.data.movements || []);
      setDispatches(d.data.dispatch_logs || []);
      setLoading(false);
    });
  }, []);

  const fmt = (dt) => dt ? new Date(dt).toLocaleString() : '—';

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
          <History size={20} className="text-indigo-600" />
        </div>
        <div><h1 className="text-2xl font-bold text-slate-800">History</h1><p className="text-slate-500 text-sm">Movement and dispatch logs</p></div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit">
        <button onClick={() => setTab('movements')} className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${tab === 'movements' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
          <MoveRight size={15} /> Movements ({movements.length})
        </button>
        <button onClick={() => setTab('dispatches')} className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${tab === 'dispatches' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
          <Truck size={15} /> Dispatches ({dispatches.length})
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-slate-400">Loading history...</div>
        ) : tab === 'movements' ? (
          movements.length === 0 ? <div className="py-12 text-center text-slate-400">No movements yet</div> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    {['Product ID', 'Product Name', 'Rack ID', 'Rack Name', 'Moved By', 'Moved At'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {movements.map((m, i) => (
                    <tr key={i} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-xs text-blue-600">{m.product_id}</td>
                      <td className="px-4 py-3 font-medium text-slate-800">{m.product_name}</td>
                      <td className="px-4 py-3 font-mono text-xs text-amber-600">{m.rack_id}</td>
                      <td className="px-4 py-3 text-slate-500">{m.rack_name}</td>
                      <td className="px-4 py-3 text-slate-500">{m.moved_by || '—'}</td>
                      <td className="px-4 py-3 text-slate-400 text-xs">{fmt(m.moved_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : (
          dispatches.length === 0 ? <div className="py-12 text-center text-slate-400">No dispatches yet</div> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    {['Product ID', 'Product Name', 'From Rack', 'Vehicle No.', 'Dispatched By', 'Dispatched At', 'Notes'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {dispatches.map((d, i) => (
                    <tr key={i} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-xs text-blue-600">{d.product_id}</td>
                      <td className="px-4 py-3 font-medium text-slate-800">{d.product_name}</td>
                      <td className="px-4 py-3 font-mono text-xs text-amber-600">{d.rack_id}</td>
                      <td className="px-4 py-3 font-bold text-red-600">{d.vehicle_number}</td>
                      <td className="px-4 py-3 text-slate-500">{d.dispatched_by || '—'}</td>
                      <td className="px-4 py-3 text-slate-400 text-xs">{fmt(d.dispatched_at)}</td>
                      <td className="px-4 py-3 text-slate-400">{d.notes || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </div>
    </div>
  );
}

