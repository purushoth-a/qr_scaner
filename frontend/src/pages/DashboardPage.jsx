import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { Package, Boxes, Truck, WarehouseIcon, PackagePlus, MoveRight, History } from 'lucide-react';

function StatCard({ icon: Icon, label, value, color, bg }) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex items-center gap-4">
      <div className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
        <Icon size={22} className={color} />
      </div>
      <div>
        <p className="text-sm text-slate-500 font-medium">{label}</p>
        <p className="text-2xl font-bold text-slate-800">{value ?? '—'}</p>
      </div>
    </div>
  );
}

function QuickAction({ to, icon: Icon, label, desc, color }) {
  return (
    <Link to={to} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-md hover:border-blue-200 transition-all group">
      <div className={`w-10 h-10 ${color} rounded-lg flex items-center justify-center mb-3`}>
        <Icon size={20} className="text-white" />
      </div>
      <h3 className="font-semibold text-slate-800 group-hover:text-blue-700 transition-colors">{label}</h3>
      <p className="text-sm text-slate-400 mt-1">{desc}</p>
    </Link>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [recentInventory, setRecentInventory] = useState([]);

  useEffect(() => {
    api.get('/inventory/stats').then(r => setStats(r.data));
    api.get('/inventory?limit=5').then(r => setRecentInventory(r.data.inventory?.slice(0, 5) || []));
  }, []);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Overview of your warehouse operations</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard icon={Package} label="Total Products" value={stats?.totalProducts} color="text-blue-600" bg="bg-blue-50" />
        <StatCard icon={Boxes} label="In Stock" value={stats?.inStock} color="text-green-600" bg="bg-green-50" />
        <StatCard icon={MoveRight} label="Moved to Rack" value={stats?.moved} color="text-amber-600" bg="bg-amber-50" />
        <StatCard icon={Truck} label="Dispatched" value={stats?.dispatched} color="text-red-500" bg="bg-red-50" />
        <StatCard icon={WarehouseIcon} label="Total Racks" value={stats?.totalRacks} color="text-purple-600" bg="bg-purple-50" />
        <StatCard icon={History} label="Total Dispatches" value={stats?.totalDispatches} color="text-indigo-600" bg="bg-indigo-50" />
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-semibold text-slate-700 mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <QuickAction to="/add-product" icon={PackagePlus} label="Add Product" desc="Register new product" color="bg-blue-500" />
          <QuickAction to="/move-product" icon={MoveRight} label="Move Product" desc="Scan & place in rack" color="bg-amber-500" />
          <QuickAction to="/dispatch" icon={Truck} label="Dispatch" desc="Load into vehicle" color="bg-red-500" />
          <QuickAction to="/inventory" icon={Boxes} label="Inventory" desc="View all products" color="bg-green-500" />
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-semibold text-slate-800">Recent Inventory</h2>
          <Link to="/inventory" className="text-blue-600 text-sm hover:underline">View all</Link>
        </div>
        {recentInventory.length === 0 ? (
          <div className="px-6 py-10 text-center text-slate-400">No inventory data yet</div>
        ) : (
          <div className="divide-y divide-slate-50">
            {recentInventory.map((item, i) => (
              <div key={i} className="px-6 py-3.5 flex items-center justify-between hover:bg-slate-50">
                <div>
                  <p className="font-medium text-slate-800 text-sm">{item.product_name}</p>
                  <p className="text-xs text-slate-400">{item.product_id} · {item.company_name}</p>
                </div>
                <div className="text-right">
                  <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${
                    item.status === 'DISPATCHED' ? 'bg-red-100 text-red-700' :
                    item.status === 'MOVED' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'
                  }`}>{item.status}</span>
                  {item.rack_id && <p className="text-xs text-slate-400 mt-1">{item.rack_id}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

