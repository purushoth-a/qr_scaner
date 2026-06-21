import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { Boxes, Search, ExternalLink } from 'lucide-react';

const STATUS_COLORS = {
  IN_STOCK: 'bg-green-100 text-green-700',
  MOVED: 'bg-amber-100 text-amber-700',
  DISPATCHED: 'bg-red-100 text-red-700',
};

export default function InventoryPage() {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    api.get('/inventory').then(r => { setInventory(r.data.inventory || []); setLoading(false); });
  }, []);

  const filtered = inventory.filter(item => {
    const q = search.toLowerCase();
    const matchSearch = !q || item.product_id?.toLowerCase().includes(q) || item.product_name?.toLowerCase().includes(q) || item.company_name?.toLowerCase().includes(q);
    const matchStatus = !statusFilter || item.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
          <Boxes size={20} className="text-green-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Inventory</h1>
          <p className="text-slate-500 text-sm">All products and their current location</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by Product ID, Name, Company..."
            className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
          <option value="">All Status</option>
          <option value="IN_STOCK">In Stock</option>
          <option value="MOVED">Moved to Rack</option>
          <option value="DISPATCHED">Dispatched</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <span className="font-semibold text-slate-800">Products ({filtered.length})</span>
        </div>
        {loading ? (
          <div className="px-6 py-12 text-center text-slate-400">Loading inventory...</div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-12 text-center text-slate-400">No products found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  {['Product ID', 'Product Name', 'Company', 'Status', 'Current Rack', 'Rack Location', 'Last Moved', ''].map(h => (
                    <th key={h} className="px-4 py-3 text-left font-medium text-slate-500 text-xs uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((item, i) => (
                  <tr key={i} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3.5 font-mono text-xs text-blue-600 font-medium">{item.product_id}</td>
                    <td className="px-4 py-3.5 font-medium text-slate-800">{item.product_name}</td>
                    <td className="px-4 py-3.5 text-slate-500">{item.company_name}</td>
                    <td className="px-4 py-3.5">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_COLORS[item.status] || 'bg-slate-100 text-slate-600'}`}>
                        {item.status?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-amber-600">{item.rack_id || '—'}</td>
                    <td className="px-4 py-3.5 text-slate-400 text-xs">{item.location || '—'}</td>
                    <td className="px-4 py-3.5 text-slate-400 text-xs">{item.moved_at ? new Date(item.moved_at).toLocaleString() : '—'}</td>
                    <td className="px-4 py-3.5">
                      <Link to={`/products/${item.product_id}`} className="text-blue-500 hover:text-blue-700">
                        <ExternalLink size={15} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

