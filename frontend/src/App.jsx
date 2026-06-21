import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import AddProductPage from './pages/AddProductPage';
import MoveProductPage from './pages/MoveProductPage';
import DispatchProductPage from './pages/DispatchProductPage';
import InventoryPage from './pages/InventoryPage';
import RacksPage from './pages/RacksPage';
import HistoryPage from './pages/HistoryPage';
import ProductDetailPage from './pages/ProductDetailPage';

function PrivateRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route index element={<DashboardPage />} />
        <Route path="add-product" element={<AddProductPage />} />
        <Route path="move-product" element={<MoveProductPage />} />
        <Route path="dispatch" element={<DispatchProductPage />} />
        <Route path="inventory" element={<InventoryPage />} />
        <Route path="racks" element={<RacksPage />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="products/:productId" element={<ProductDetailPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
