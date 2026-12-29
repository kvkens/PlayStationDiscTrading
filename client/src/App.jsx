import { Routes, Route, Navigate } from 'react-router-dom';
import UserLayout from './components/UserLayout';
import AdminLayout from './components/AdminLayout';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import PsStore from './pages/PsStore';
import DiscDetail from './pages/DiscDetail';
import Cart from './pages/Cart';
import Orders from './pages/Orders';
import Recharge from './pages/Recharge';
import Dashboard from './pages/admin/Dashboard';
import DiscManage from './pages/admin/DiscManage';
import PointCardManage from './pages/admin/PointCardManage';
import OrderManage from './pages/admin/OrderManage';
import UserManage from './pages/admin/UserManage';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* 用户端 */}
      <Route element={<UserLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/psstore" element={<Navigate to="/psstore/deals" replace />} />
        <Route path="/psstore/:tab" element={<PsStore />} />
        <Route path="/disc/:id" element={<DiscDetail />} />
        <Route
          path="/cart"
          element={
            <PrivateRoute>
              <Cart />
            </PrivateRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <PrivateRoute>
              <Orders />
            </PrivateRoute>
          }
        />
        <Route
          path="/recharge"
          element={
            <PrivateRoute>
              <Recharge />
            </PrivateRoute>
          }
        />
      </Route>

      {/* 管理端 */}
      <Route
        path="/admin"
        element={
          <PrivateRoute admin>
            <AdminLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="discs" element={<DiscManage />} />
        <Route path="pointcards" element={<PointCardManage />} />
        <Route path="orders" element={<OrderManage />} />
        <Route path="users" element={<UserManage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
