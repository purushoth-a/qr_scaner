import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, PackagePlus, MoveRight, Truck, Boxes,
  WarehouseIcon, History, Menu, X, LogOut, User, ChevronRight
} from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/add-product', icon: PackagePlus, label: 'Add Product' },
  { to: '/move-product', icon: MoveRight, label: 'Move Product' },
  { to: '/dispatch', icon: Truck, label: 'Dispatch Product' },
  { to: '/inventory', icon: Boxes, label: 'Inventory' },
  { to: '/racks', icon: WarehouseIcon, label: 'Racks' },
  { to: '/history', icon: History, label: 'History' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-blue-700">
        <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center">
          <span className="text-blue-600 font-black text-lg">W</span>
        </div>
        <div>
          <div className="text-white font-bold text-base leading-tight">GodownQR</div>
          <div className="text-blue-300 text-xs">Warehouse System</div>
        </div>
      </div>
      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label, end }) => (
          <NavLink key={to} to={to} end={end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive ? 'bg-white text-blue-700 shadow-sm' : 'text-blue-100 hover:bg-blue-700 hover:text-white'
              }`
            }>
            <Icon size={18} />
            {label}
            <ChevronRight size={14} className="ml-auto opacity-40" />
          </NavLink>
        ))}
      </nav>
      {/* User */}
      <div className="px-4 py-4 border-t border-blue-700">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center">
            <User size={16} className="text-white" />
          </div>
          <div>
            <div className="text-white text-sm font-medium">{user?.username}</div>
            <div className="text-blue-300 text-xs capitalize">{user?.role}</div>
          </div>
        </div>
        <button onClick={handleLogout}
          className="w-full flex items-center gap-2 text-blue-200 hover:text-white text-sm py-1.5 px-2 rounded hover:bg-blue-700 transition-colors">
          <LogOut size={15} /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-60 bg-blue-800 flex-shrink-0">
        <SidebarContent />
      </aside>
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-64 bg-blue-800 z-50">
            <SidebarContent />
          </aside>
        </div>
      )}
      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-slate-200 px-4 py-3 flex items-center gap-3 lg:hidden">
          <button onClick={() => setSidebarOpen(true)} className="p-1 rounded hover:bg-slate-100">
            <Menu size={22} className="text-slate-600" />
          </button>
          <span className="font-bold text-blue-700 text-lg">GodownQR</span>
        </header>
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

