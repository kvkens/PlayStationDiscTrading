import { Navigate, useLocation } from 'react-router-dom';
import { Result } from 'antd';
import { useAuth } from '../store/AuthContext';

// 登录校验 / 管理员校验路由
export default function PrivateRoute({ children, admin = false }) {
  const { user, token } = useAuth();
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  if (admin && user?.role !== 'admin') {
    return <Result status="403" title="403" subTitle="需要管理员权限才能访问该页面" />;
  }
  return children;
}
